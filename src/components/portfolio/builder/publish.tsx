"use client"

import Link from "next/link"
import { useState, useTransition } from "react"
import { CheckCircle2, CircleAlert, ExternalLink, History, RotateCcw, Rocket, Save } from "lucide-react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { publishPortfolio } from "@/lib/portfolio/publish-actions"
import { slugify } from "@/lib/portfolio/schema"
import type { Portfolio } from "@/lib/portfolio/types"
import { isSupabaseConfigured } from "@/lib/supabase/env"
import { cn } from "@/lib/utils"
import { Text } from "../editor/fields"
import { useVersions } from "../use-versions"
import { useEditor } from "./store"

export function readiness(p: Portfolio) {
  const c = p.content
  const samples = [...c.projects, ...c.services, ...c.testimonials, ...c.stats, ...c.experience].filter((x) => x.sample).length
  const missingAlt = [c.profile.photo, c.profile.heroMedia, ...c.projects.flatMap((x) => [x.cover, ...x.gallery])].filter((m) => m && m.src && !m.alt).length
  return [
    { ok: !!c.profile.name && !!c.profile.headline, label: "Name and headline added" },
    { ok: !!c.profile.email || !!c.profile.bookingUrl, label: "A way to contact you (email or booking link)" },
    { ok: c.projects.length + c.services.length > 0, label: "At least one project or service" },
    { ok: samples === 0, label: samples ? `${samples} sample item${samples === 1 ? "" : "s"} still to replace or remove` : "No sample content left" },
    { ok: missingAlt === 0, label: missingAlt ? `${missingAlt} image${missingAlt === 1 ? "" : "s"} missing a description` : "Every image has a description" },
    { ok: !!c.seo.description, label: "Search description written" },
  ]
}

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })

export function PublishDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const doc = useEditor((s) => s.doc)
  const change = useEditor((s) => s.change)
  const { published, add } = useVersions(doc.id)
  const [pending, start] = useTransition()
  const [error, setError] = useState("")
  const checks = readiness(doc)
  const online = isSupabaseConfigured
  const unchanged = published && JSON.stringify(published.doc) === JSON.stringify({ ...doc, updatedAt: published.doc.updatedAt })

  function publish() {
    setError("")
    start(async () => {
      if (online) {
        const result = await publishPortfolio(doc)
        if (!result.ok) { setError(result.error); return }
      }
      try {
        add("published", doc, online ? `Published to /p/${doc.slug}` : "Published version")
      } catch {
        setError("Browser storage is full. Remove old versions or unused uploaded images, then try again.")
        return
      }
      toast.success(online ? "Your portfolio is live." : "Published version saved in this browser.")
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Publish your portfolio</DialogTitle>
          <DialogDescription>
            Publishing copies your current draft to the {online ? "live website" : "published version"}. Later edits stay in the draft until you publish again.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Text label="Web address" value={doc.slug} max={60} hint={online ? `Your site: /p/${doc.slug || "your-name"}` : `Reserved for when online publishing is connected: /p/${doc.slug || "your-name"}`}
            onChange={(v) => change((d) => ({ ...d, slug: slugify(v, "").slice(0, 60) }), "slug")} />
          {!online && (
            <p className="rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              <strong>Online publishing isn&apos;t connected in this workspace.</strong> Publishing here saves a separate published version you can view in this browser. It isn&apos;t visible to anyone else until Gigwise is connected to Supabase.
            </p>
          )}
          <div>
            <p className="mb-2 text-xs font-semibold">Before you share it</p>
            <ul className="space-y-1.5">
              {checks.map((c) => (
                <li key={c.label} className="flex gap-2 text-xs">
                  {c.ok ? <CheckCircle2 className="size-4 shrink-0 text-primary" aria-hidden /> : <CircleAlert className="size-4 shrink-0 text-amber-600" aria-hidden />}
                  <span className={c.ok ? "text-ink-600" : "font-medium"}>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>
          {published && (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
              Last published {when(published.at)}{unchanged ? " · no changes since" : " · the draft has changes"}
              <Link href={online ? `/p/${published.doc.slug}` : `/site/published/${doc.id}`} target="_blank" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                View published <ExternalLink className="size-3" aria-hidden />
              </Link>
            </p>
          )}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          <Button variant="pine" onClick={publish} disabled={pending || !doc.slug}>
            <Rocket data-icon="inline-start" /> {pending ? "Publishing…" : published ? "Publish changes" : "Publish"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function VersionsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const doc = useEditor((s) => s.doc)
  const change = useEditor((s) => s.change)
  const { versions, add, remove } = useVersions(doc.id)
  const [label, setLabel] = useState("")
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><History className="size-5" aria-hidden /> Versions</DialogTitle>
          <DialogDescription>Save a restore point before big changes. Restoring replaces the draft, and you can undo it.</DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={80} placeholder="Name this version (optional)" className="h-9 flex-1 rounded-lg border bg-card px-3 text-sm outline-none focus:border-sky-500" />
          <Button size="sm" variant="outline" onClick={() => {
            try { add("saved", doc, label.trim() || "Saved version"); setLabel(""); toast.success("Version saved") } catch { toast.error("Browser storage is full.") }
          }}><Save data-icon="inline-start" /> Save</Button>
        </div>
        <ul className="max-h-80 space-y-1.5 overflow-y-auto">
          {versions.length === 0 && <li className="rounded-lg border border-dashed p-4 text-center text-xs text-ink-soft">No saved versions yet.</li>}
          {versions.map((v) => (
            <li key={v.id} className="flex items-center gap-3 rounded-lg border p-2.5">
              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", v.kind === "published" ? "bg-lime/50 text-pine" : "bg-ink-100 text-ink-600")}>{v.kind === "published" ? "Published" : "Saved"}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium">{v.label}</span><span className="text-[11px] text-ink-soft">{when(v.at)}</span></span>
              <Button size="sm" variant="outline" onClick={() => { change(() => ({ ...v.doc, id: doc.id, createdAt: doc.createdAt })); toast("Draft restored from this version.", { action: { label: "Undo", onClick: () => useEditor.getState().undo() } }) }}>
                <RotateCcw data-icon="inline-start" /> Restore
              </Button>
              {v.kind === "saved" && <button type="button" onClick={() => remove(v.id)} className="text-[11px] font-semibold text-red-600 hover:underline">Delete</button>}
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-ink-soft">Versions are kept in this browser (latest 15 per portfolio).</p>
        <DialogFooter>
          <Link href={`/site/draft/${doc.id}`} target="_blank" className={buttonVariants({ variant: "outline" })}>Open draft preview</Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
