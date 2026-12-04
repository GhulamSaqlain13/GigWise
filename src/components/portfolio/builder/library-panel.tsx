"use client"

import { useMemo, useState } from "react"
import { useDraggable } from "@dnd-kit/core"
import { Monitor, Plus, Search, Smartphone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { blocks, categoryLabels, type BlockCategory, type BlockDef } from "@/lib/portfolio/blocks"
import { cn } from "@/lib/utils"
import { insertSection, whyNotPlaceable } from "./actions"
import { BlockPreview } from "./block-preview"
import { currentPage, useEditor } from "./store"

const categories = Object.keys(categoryLabels) as BlockCategory[]
// The hero belongs to the template; it's never added from the library.
const library = blocks.filter((b) => b.type !== "hero")

export function LibraryPanel() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<BlockCategory | null>(null)
  const [preview, setPreview] = useState<BlockDef | null>(null)
  const insertAt = useEditor((s) => s.insertAt)
  const set = useEditor((s) => s.set)
  const q = query.trim().toLowerCase()
  const list = useMemo(
    () => library.filter((b) => (!category || b.category === category) && (!q || `${b.name} ${b.description} ${categoryLabels[b.category]}`.toLowerCase().includes(q))),
    [category, q],
  )
  return (
    <div className="p-3">
      <label className="relative block">
        <span className="sr-only">Search sections</span>
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search sections" className="h-9 w-full rounded-lg border bg-card pr-3 pl-8 text-[13px] outline-none focus:border-sky-500" />
      </label>
      <div role="group" aria-label="Section categories" className="mt-2.5 flex flex-wrap gap-1">
        {[null, ...categories].map((c) => (
          <button key={c ?? "all"} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}
            className="rounded-full border bg-card px-2.5 py-1 text-[11px] font-medium text-ink-600 hover:border-ink-300 aria-pressed:border-sky-500 aria-pressed:bg-sky-500 aria-pressed:text-white">
            {c ? categoryLabels[c] : "All"}
          </button>
        ))}
      </div>
      {insertAt !== null && (
        <p className="mt-3 flex items-center justify-between rounded-lg bg-sky-50 px-3 py-2 text-[11px] font-medium text-sky-900">
          Adding at the spot you picked. <button type="button" className="font-semibold underline" onClick={() => set({ insertAt: null })}>Cancel</button>
        </p>
      )}
      <p className="mt-3 text-[11px] text-ink-soft">Drag onto the page, or click for a larger preview. Sections take on your theme automatically.</p>
      {categories.filter((c) => list.some((b) => b.category === c)).map((c) => (
        <section key={c} className="mt-4">
          <h3 className="mb-2 text-[11px] font-bold tracking-wider text-ink-500 uppercase">{categoryLabels[c]}</h3>
          <div className="grid gap-2.5">
            {list.filter((b) => b.category === c).map((b) => <LibraryCard key={b.type} def={b} onOpen={() => setPreview(b)} />)}
          </div>
        </section>
      ))}
      {list.length === 0 && <p className="mt-6 text-center text-xs text-ink-soft">No sections match “{query}”.</p>}
      <PreviewDialog def={preview} onClose={() => setPreview(null)} />
    </div>
  )
}

function LibraryCard({ def, onOpen }: { def: BlockDef; onOpen: () => void }) {
  const doc = useEditor((s) => s.doc)
  const route = useEditor((s) => s.route)
  const why = whyNotPlaceable(def.type, currentPage(route), doc)
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `lib:${def.type}`, data: { kind: "new-block", type: def.type, name: def.name }, disabled: Boolean(why) })
  return (
    <article ref={setNodeRef} className={cn("group overflow-hidden rounded-xl border bg-card transition-[border-color,box-shadow]", why ? "opacity-60" : "hover:border-sky-400 hover:shadow-sm", isDragging && "opacity-40")}>
      <button type="button" onClick={onOpen} {...attributes} {...listeners} aria-label={`Preview ${def.name}`} className={cn("block w-full touch-none border-b bg-ink-50 text-left", !why && "cursor-grab active:cursor-grabbing")}>
        <BlockPreview doc={doc} type={def.type} maxHeight={110} />
      </button>
      <div className="flex items-start gap-2 p-2.5">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            {def.name}
            {def.variants.length > 1 && <span className="rounded-full bg-ink-100 px-1.5 text-[10px] font-medium text-ink-500">{def.variants.length} layouts</span>}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">{why ?? def.description}</p>
        </div>
        <button type="button" disabled={Boolean(why)} onClick={() => insertSection(def.type)} aria-label={`Add ${def.name}`} title="Add section"
          className="grid size-7 shrink-0 place-items-center rounded-md bg-sky-500 text-white hover:bg-sky-600 disabled:bg-ink-200">
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </article>
  )
}

function PreviewDialog({ def, onClose }: { def: BlockDef | null; onClose: () => void }) {
  const doc = useEditor((s) => s.doc)
  const route = useEditor((s) => s.route)
  const [variant, setVariant] = useState<string | undefined>()
  const [mobile, setMobile] = useState(false)
  const open = def !== null
  const why = def ? whyNotPlaceable(def.type, currentPage(route), doc) : null
  const v = def && def.variants.some(([x]) => x === variant) ? variant : def?.variants[0]?.[0]
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { onClose(); setVariant(undefined) } }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
        {def && (
          <>
            <DialogHeader>
              <DialogTitle>{def.name}</DialogTitle>
              <DialogDescription>{def.description} Shown with your current theme{def.builtIn ? " and your content" : ""}; sample text fills anything you haven&apos;t written yet.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {def.variants.length > 1 ? (
                <div role="radiogroup" aria-label="Layout" className="flex flex-wrap gap-1">
                  {def.variants.map(([value, label]) => (
                    <button key={value || "default"} type="button" role="radio" aria-checked={v === value} onClick={() => setVariant(value)}
                      className="rounded-full border px-3 py-1 text-xs font-semibold aria-checked:border-sky-500 aria-checked:bg-sky-500 aria-checked:text-white">{label}</button>
                  ))}
                </div>
              ) : <span />}
              <div role="group" aria-label="Preview size" className="flex rounded-lg bg-ink-100 p-0.5">
                <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)} aria-label="Desktop" className="grid size-8 place-items-center rounded-md aria-pressed:bg-white aria-pressed:shadow-sm"><Monitor className="size-4" aria-hidden /></button>
                <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)} aria-label="Mobile" className="grid size-8 place-items-center rounded-md aria-pressed:bg-white aria-pressed:shadow-sm"><Smartphone className="size-4" aria-hidden /></button>
              </div>
            </div>
            <div className="max-h-[56vh] overflow-y-auto rounded-xl border bg-ink-100 p-3">
              <div className={cn("mx-auto overflow-hidden rounded-lg bg-white shadow", mobile ? "w-[300px]" : "w-full")}>
                <BlockPreview key={`${def.type}-${v}-${mobile}`} doc={doc} type={def.type} variant={v} width={mobile ? 390 : 1240} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-ink-soft">{why ?? "You can change the layout and colours after adding it."}</p>
              <Button variant="pine" disabled={Boolean(why)} onClick={() => { insertSection(def.type, v); onClose() }}>
                <Plus data-icon="inline-start" /> Add section
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
