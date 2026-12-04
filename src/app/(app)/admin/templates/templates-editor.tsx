"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Field, controlClass } from "@/components/app/form-bits"
import { getTemplate, professionLabels, styleLabels } from "@/lib/portfolio/templates"
import type { TemplateSetting } from "@/lib/site/schema"
import { saveTemplates } from "../actions"
import { Panel, RowControls, SaveBar, Switch, move, useSettingsEditor } from "../admin-bits"

// Template designs live in code (components/portfolio/templates). Admins choose
// which ones users see, in what order, and how they're named in the gallery.
export function TemplatesEditor({ initial }: { initial: TemplateSetting[] }) {
  const editor = useSettingsEditor(initial, saveTemplates, "templates")
  const { value: list, setValue } = editor
  const update = (i: number, patch: Partial<TemplateSetting>) => setValue(list.map((t, j) => (j === i ? { ...t, ...patch } : t)))

  return (
    <div className="space-y-6">
      <Panel
        title="Portfolio templates"
        description="Hidden templates can't be picked for new portfolios; existing portfolios keep working. The order here is the gallery order."
      >
        <div className="space-y-4">
          {list.map((item, i) => {
            const meta = getTemplate(item.id)
            return (
              <div key={item.id} className="grid gap-4 rounded-xl border p-4 md:grid-cols-[220px_minmax(0,1fr)]">
                <div className="overflow-hidden rounded-lg border bg-ink-100">
                  <Image src={meta.preview} alt={`${meta.name} preview`} width={440} height={275} className="aspect-[8/5] w-full object-cover object-top" />
                </div>
                <div className="min-w-0 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-[13px] text-ink-soft">
                      <Switch checked={!item.hidden} label={`Show ${item.name}`} onChange={(shown) => update(i, { hidden: !shown })} />
                      Visible
                    </label>
                    <Link href={`/site/demo/${item.id}`} target="_blank" className="inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:underline">
                      Open demo <ArrowUpRight className="size-3.5" aria-hidden />
                    </Link>
                    <span className="ml-auto">
                      <RowControls label={item.name} first={i === 0} last={i === list.length - 1} onUp={() => setValue(move(list, i, -1))} onDown={() => setValue(move(list, i, 1))} />
                    </span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
                    <Field id={`${item.id}-name`} label="Gallery name">
                      <input id={`${item.id}-name`} className={controlClass} maxLength={40} value={item.name} onChange={(e) => update(i, { name: e.target.value })} />
                    </Field>
                    <Field id={`${item.id}-tagline`} label="Tagline" hint="Leave empty to use the built-in tagline.">
                      <input id={`${item.id}-tagline`} className={controlClass} maxLength={140} value={item.tagline} placeholder={meta.tagline} onChange={(e) => update(i, { tagline: e.target.value })} />
                    </Field>
                  </div>
                  <p className="text-xs text-ink-soft">
                    {meta.category} · {meta.professions.map((p) => professionLabels[p]).join(", ")} · {meta.styles.map((s) => styleLabels[s]).join(", ")}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </Panel>
      <SaveBar {...editor} />
    </div>
  )
}
