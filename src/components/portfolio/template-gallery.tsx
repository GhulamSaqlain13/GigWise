"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { ArrowRight, Eye, SearchX } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { professionLabels, styleLabels, type TemplateMeta } from "@/lib/portfolio/templates"
import type { DesignStyle, Profession } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { useTemplates } from "./templates-context"

export function TemplateThumb({ template, className, priority }: { template: TemplateMeta; className?: string; priority?: boolean }) {
  return (
    <div className={cn("overflow-hidden bg-ink-100", className)}>
      <Image
        src={template.preview}
        alt={`${template.name} template homepage`}
        width={960}
        height={600}
        priority={priority}
        sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
        className="aspect-[8/5] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </div>
  )
}

export function TemplateCard({ template, priority }: { template: TemplateMeta; priority?: boolean }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-[20px] border bg-card transition-[box-shadow,border-color] hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_oklch(0.318_0.054_170/0.35)]">
      <Link href={`/site/demo/${template.id}`} aria-label={`Preview ${template.name}`} className="block border-b">
        <TemplateThumb template={template} priority={priority} />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[15px] font-extrabold text-foreground">{template.name}</h3>
          <span className="truncate text-[11px] text-ink-soft">{template.category}</span>
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{template.tagline}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Design style">
          {template.styles.map((s) => <li key={s} className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-700">{styleLabels[s]}</li>)}
        </ul>
        <div className="mt-auto flex gap-2 pt-4">
          <Link href={`/site/demo/${template.id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "flex-1")}>
            <Eye data-icon="inline-start" /> Preview
          </Link>
          <Link href={`/portfolio/new?template=${template.id}`} className={cn(buttonVariants({ variant: "pine", size: "sm" }), "flex-1")}>
            Use template <ArrowRight data-icon="inline-end" />
          </Link>
        </div>
      </div>
    </article>
  )
}

function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: Record<T, string>; value: T | null; onChange: (v: T | null) => void }) {
  const keys = Object.keys(options) as T[]
  return (
    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start">
      <span className="w-28 shrink-0 pt-1.5 text-xs font-semibold tracking-wider text-ink-faint uppercase">{label}</span>
      <div role="group" aria-label={`Filter by ${label.toLowerCase()}`} className="flex flex-wrap gap-1.5">
        {[null, ...keys].map((k) => (
          <button
            key={k ?? "all"}
            type="button"
            aria-pressed={value === k}
            onClick={() => onChange(k)}
            className="rounded-full border bg-card px-3 py-1.5 text-[13px] font-medium text-ink-700 transition-colors hover:border-primary/50 aria-pressed:border-pine aria-pressed:bg-pine aria-pressed:text-white"
          >
            {k ? options[k] : "All"}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Two independent ways in: what you do, and how you want it to look. */
export function TemplateGallery() {
  const { templates } = useTemplates()
  const [profession, setProfession] = useState<Profession | null>(null)
  const [style, setStyle] = useState<DesignStyle | null>(null)
  const list = templates.filter((t) => (!profession || t.professions.includes(profession)) && (!style || t.styles.includes(style)))
  return (
    <>
      <div className="mb-7 space-y-3 rounded-[20px] border bg-card p-4">
        <Chips label="Profession" options={professionLabels} value={profession} onChange={setProfession} />
        <Chips label="Design style" options={styleLabels} value={style} onChange={setStyle} />
        <p className="text-xs text-ink-soft" aria-live="polite">
          {list.length} of {templates.length} templates. Every template works for any profession; these filters show the best starting points.
        </p>
      </div>
      {list.length === 0 ? (
        <div className="flex flex-col items-center rounded-[20px] border border-dashed border-border-strong bg-card px-6 py-12 text-center">
          <SearchX className="size-6 text-ink-faint" aria-hidden />
          <h3 className="mt-3 font-bold">No template matches both filters</h3>
          <p className="mt-1 max-w-sm text-sm text-ink-soft">Try a different style, or clear a filter. Any template can be adapted to your work.</p>
          <button type="button" onClick={() => { setProfession(null); setStyle(null) }} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4")}>Clear filters</button>
        </div>
      ) : (
        <div className="grid gap-[18px] sm:grid-cols-2 xl:grid-cols-3">
          {list.map((t, i) => <TemplateCard key={t.id} template={t} priority={i < 3} />)}
        </div>
      )}
    </>
  )
}
