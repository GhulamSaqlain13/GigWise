"use client"

import Image from "next/image"
import { Check as CheckIcon } from "lucide-react"
import { toast } from "sonner"
import { useTemplates } from "@/components/portfolio/templates-context"
import { switchTemplate } from "@/lib/portfolio/schema"
import { layoutLabels } from "@/lib/portfolio/templates"
import { accentSwatches, contrast, fontStack, fonts, getPalette, palettes } from "@/lib/portfolio/themes"
import type { Design, FontId, TemplateId } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { Check, Group, Segmented, Select, labelClass } from "../editor/fields"
import { useEditor } from "./store"

function ColorRow({ label, value, fallback, onChange, warning }: { label: string; value: string; fallback: string; onChange: (v: string) => void; warning?: string | null }) {
  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="flex items-center gap-2">
        <label className="relative size-8 shrink-0 cursor-pointer overflow-hidden rounded-md ring-1 ring-black/15" style={{ background: value || fallback }}>
          <input type="color" value={value || fallback} onChange={(e) => onChange(e.target.value)} aria-label={`${label} colour`} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
        <code className="flex-1 text-xs text-ink-600">{value || `${fallback} (palette)`}</code>
        {value && <button type="button" onClick={() => onChange("")} className="text-[11px] font-semibold text-sky-700 hover:underline">Reset</button>}
      </div>
      {warning && <p className="mt-1 text-[11px] text-amber-700">{warning}</p>}
    </div>
  )
}

export function ThemePanel() {
  const design = useEditor((s) => s.doc.design)
  const change = useEditor((s) => s.change)
  const { templates, getTemplate } = useTemplates()
  const meta = getTemplate(design.template)
  const pal = getPalette(design.template, design.palette)
  const set = (patch: Partial<Design>, key?: string) => change((d) => ({ ...d, design: { ...d.design, ...patch } }), key)
  const fontOptions = fonts.map((f) => [f.id, `${f.label}${f.kind === "serif" ? " (serif)" : ""}`] as [FontId, string])
  const choices = templates.some((t) => t.id === meta.id) ? templates : [meta, ...templates]

  const bg = design.background || pal.bg
  const text = design.textColor || pal.text
  const lowText = (design.background || design.textColor) && contrast(bg, text) < 4.5
  const accent = design.accent || pal.accent
  const lowAccent = design.accent && contrast(design.accent, bg) < 1.6

  function pickTemplate(id: TemplateId) {
    if (id === design.template) return
    change((d) => ({ ...d, design: switchTemplate(d.design, id) }))
    toast(`Switched to ${getTemplate(id).name}. Every page, section and piece of content is kept.`, {
      action: { label: "Undo", onClick: () => useEditor.getState().undo() },
    })
  }

  return (
    <div className="space-y-3 p-3">
      <Group title="Template" defaultOpen badge={<span className="text-[11px] font-semibold text-sky-700">{meta.name}</span>}>
        <p className="text-[11px] leading-relaxed text-ink-soft">Switching keeps all content and sections; they redraw in the new design. Colours and fonts take the new template&apos;s defaults.</p>
        <div className="grid grid-cols-2 gap-2">
          {choices.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === design.template} onClick={() => pickTemplate(t.id)}
              className={cn("overflow-hidden rounded-lg border-2 text-left", t.id === design.template ? "border-sky-500" : "border-transparent ring-1 ring-border hover:ring-sky-300")}>
              <Image src={t.preview} alt="" width={320} height={200} className="aspect-[8/5] w-full bg-ink-100 object-cover object-top" />
              <span className="flex items-center justify-between gap-1 px-2 py-1.5 text-[12px] font-semibold"><span className="truncate">{t.name}</span>{t.id === design.template && <CheckIcon className="size-3.5 text-sky-600" aria-hidden />}</span>
            </button>
          ))}
        </div>
      </Group>

      <Group title="Presets" defaultOpen>
        <div className="grid grid-cols-2 gap-2">
          {meta.presets.map((p) => {
            const pp = getPalette(design.template, p.palette)
            const on = design.palette === p.palette && design.headingFont === p.heading && design.bodyFont === p.body && !design.accent && !design.background && !design.textColor
            return (
              <button key={p.id} type="button" aria-pressed={on} onClick={() => set({ palette: p.palette, headingFont: p.heading, bodyFont: p.body, accent: "", background: "", textColor: "" })}
                className={cn("rounded-lg border-2 p-1.5 text-left", on ? "border-sky-500" : "border-transparent ring-1 ring-border hover:ring-sky-300")}>
                {/* Swatches show the user's site colours, so they're inline styles. */}
                <span className="flex h-8 items-center gap-1 rounded-md px-2" style={{ background: pp.bg, color: pp.text }}>
                  <span className="text-[13px] font-bold" style={{ fontFamily: fontStack(p.heading) }}>Aa</span>
                  <span className="ml-auto size-3 rounded-full" style={{ background: pp.accent }} />
                </span>
                <span className="mt-1 block truncate text-[11px] font-semibold">{p.name}</span>
              </button>
            )
          })}
        </div>
      </Group>

      <Group title="Colours" defaultOpen>
        <div>
          <span className={labelClass}>Palette</span>
          <div className="grid grid-cols-3 gap-1.5">
            {palettes[design.template].map((p) => (
              <button key={p.id} type="button" aria-pressed={p.id === design.palette} onClick={() => set({ palette: p.id, accent: "", background: "", textColor: "" })}
                className={cn("rounded-lg border-2 p-1", p.id === design.palette ? "border-sky-500" : "border-transparent ring-1 ring-border")}>
                <span className="flex h-6 overflow-hidden rounded ring-1 ring-black/5" aria-hidden>
                  <span className="flex-[3]" style={{ background: p.bg }} /><span className="flex-1" style={{ background: p.text }} /><span className="flex-1" style={{ background: p.accent }} />
                </span>
                <span className="mt-1 block truncate text-[10px] font-semibold">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className={labelClass}>Accent colour</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {accentSwatches.map((c) => (
              <button key={c} type="button" aria-label={`Accent ${c}`} aria-pressed={accent.toLowerCase() === c} onClick={() => set({ accent: c }, "accent")}
                className={cn("size-6 rounded-full border-2 border-white shadow-[0_0_0_1px_var(--color-ink-300)]", accent.toLowerCase() === c && "shadow-[0_0_0_2px_var(--color-sky-500)]")} style={{ background: c }} />
            ))}
          </div>
        </div>
        <ColorRow label="Custom accent" value={design.accent} fallback={pal.accent} onChange={(accent) => set({ accent }, "accent")} warning={lowAccent ? "Too close to the background, so the palette accent is used." : null} />
        <ColorRow label="Background" value={design.background} fallback={pal.bg} onChange={(background) => set({ background }, "background")} />
        <ColorRow label="Text" value={design.textColor} fallback={pal.text} onChange={(textColor) => set({ textColor }, "textColor")} warning={lowText ? "Text and background need more contrast to be readable, so the palette colours are used." : null} />
      </Group>

      <Group title="Typography" defaultOpen>
        <Select label="Heading font" value={design.headingFont} options={fontOptions} onChange={(headingFont) => set({ headingFont })} />
        <Select label="Body font" value={design.bodyFont} options={fontOptions} onChange={(bodyFont) => set({ bodyFont })} />
        <Segmented label="Text size" value={design.textScale} options={[["compact", "Compact"], ["default", "Default"], ["large", "Large"]]} onChange={(textScale) => set({ textScale })} />
      </Group>

      <Group title="Style">
        <Segmented label="Button & card corners" value={design.corners} options={[["sharp", "Square"], ["soft", "Soft"], ["round", "Round"]]} onChange={(corners) => set({ corners })} />
        <Segmented label="Image style" value={design.imageTreatment} options={[["natural", "Natural"], ["muted", "Muted"], ["mono", "Black & white"]]} onChange={(imageTreatment) => set({ imageTreatment })} />
        <Segmented label="Default project layout" value={meta.projectLayouts.includes(design.projectLayout) ? design.projectLayout : meta.projectLayouts[0]}
          options={meta.projectLayouts.map((l) => [l, layoutLabels[l]])} onChange={(projectLayout) => set({ projectLayout })} />
        <Check label={meta.backgroundDetail} hint="The template's background graphic." checked={design.backgroundDetail} onChange={(backgroundDetail) => set({ backgroundDetail })} />
        <Check label="Scroll animations" hint="Never shown to visitors who prefer reduced motion." checked={design.animations} onChange={(animations) => set({ animations })} />
        <button type="button" onClick={() => set({ headingFont: meta.fonts.heading, bodyFont: meta.fonts.body, palette: meta.defaultPalette, accent: "", background: "", textColor: "" })} className="text-[11px] font-semibold text-sky-700 hover:underline">
          Restore {meta.name}&apos;s original look
        </button>
      </Group>
    </div>
  )
}
