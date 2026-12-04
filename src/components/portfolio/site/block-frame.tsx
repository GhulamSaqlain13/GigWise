"use client"

import type { CSSProperties, ReactNode } from "react"
import { useDroppable } from "@dnd-kit/core"
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Plus, Trash2 } from "lucide-react"
import { getBlock } from "@/lib/portfolio/blocks"
import { effectiveAccent, getPalette, readableOn } from "@/lib/portfolio/themes"
import type { BlockBackground, Design, SectionInstance } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { useSite } from "./context"

const mix = (a: string, pct: number, b: string) => `color-mix(in oklab, ${a} ${pct}%, ${b})`

/** Token overrides for a section's background choice, derived from the palette. */
export function surfaceVars(design: Design, mode: BlockBackground): CSSProperties | undefined {
  if (mode === "default") return undefined
  const pal = getPalette(design.template, design.palette)
  const bg = design.background || pal.bg
  const text = design.textColor || pal.text
  const accent = effectiveAccent(pal, design.accent)
  if (mode === "surface") return { "--pf-bg": pal.surface } as CSSProperties
  if (mode === "soft") return { "--pf-bg": mix(accent, 10, bg), "--pf-surface": bg } as CSSProperties
  if (mode === "accent") {
    const on = readableOn(accent)
    return {
      "--pf-bg": accent, "--pf-text": on, "--pf-muted": mix(on, 75, accent), "--pf-border": mix(on, 25, accent),
      "--pf-surface": mix(on, 10, accent), "--pf-soft": mix(on, 14, accent), "--pf-accent": on, "--pf-on-accent": accent,
    } as CSSProperties
  }
  return {
    "--pf-bg": text, "--pf-text": bg, "--pf-muted": mix(bg, 68, text), "--pf-border": mix(bg, 18, text),
    "--pf-surface": mix(bg, 7, text), "--pf-soft": mix(accent, 22, text),
  } as CSSProperties
}

const space = { none: "", sm: "1.5rem", md: "3.5rem", lg: "6rem" }

/** Wraps every placed section: style overrides for visitors, selection and toolbar for editors. */
export function BlockFrame({ instance, first, last, children }: { instance: SectionInstance; first: boolean; last: boolean; children: ReactNode }) {
  const { portfolio, editor } = useSite()
  const vars = surfaceVars(portfolio.design, instance.style.background)
  const style: CSSProperties = { ...vars, paddingTop: space[instance.style.spaceAbove] || undefined, paddingBottom: space[instance.style.spaceBelow] || undefined }
  const themed = instance.style.background !== "default"

  if (!editor?.editing) {
    return <div data-block={instance.id} style={style} className={cn(themed && "bg-(--pf-bg) text-(--pf-text)")}>{children}</div>
  }

  const name = instance.label || getBlock(instance.type)?.name || instance.type
  const selected = editor.selectedBlock === instance.id
  const locked = instance.type === "hero"
  const tools: { icon: typeof Copy; label: string; action: "up" | "down" | "duplicate" | "hide" | "delete"; disabled?: boolean }[] = [
    { icon: ArrowUp, label: "Move up", action: "up", disabled: locked || first },
    { icon: ArrowDown, label: "Move down", action: "down", disabled: locked || last },
    { icon: Copy, label: "Duplicate", action: "duplicate", disabled: locked || getBlock(instance.type)?.unique },
    { icon: EyeOff, label: "Hide", action: "hide" },
    { icon: Trash2, label: "Delete", action: "delete", disabled: locked },
  ]
  return (
    <div
      data-block={instance.id}
      style={style}
      onClick={() => editor.select({ kind: "block", id: instance.id })}
      className={cn(
        "group/block relative outline-offset-[-2px] transition-[outline-color]",
        themed && "bg-(--pf-bg) text-(--pf-text)",
        selected ? "outline-2 outline-solid outline-sky-500" : "hover:outline-2 hover:outline-dashed hover:outline-sky-500/70",
      )}
    >
      <div className={cn("pointer-events-none absolute top-2 left-2 z-30 flex items-center gap-1 font-sans opacity-0 transition-opacity group-hover/block:opacity-100", selected && "opacity-100")}>
        <span className="rounded-md bg-sky-500 px-2 py-1 text-[11px] font-semibold text-white shadow">{name}</span>
        {selected && (
          <span className="pointer-events-auto flex rounded-md bg-white p-0.5 text-zinc-700 shadow ring-1 ring-black/10">
            {tools.map(({ icon: Icon, label, action, disabled }) => (
              <button
                key={action}
                type="button"
                title={label}
                aria-label={`${label}: ${name}`}
                disabled={disabled}
                onClick={(e) => { e.stopPropagation(); editor.blockAction(instance.id, action) }}
                className="grid size-7 place-items-center rounded hover:bg-zinc-100 disabled:opacity-30"
              >
                <Icon className="size-3.5" aria-hidden />
              </button>
            ))}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

/** Collapsed stand-in for a hidden section, so it can be found and shown again. */
export function HiddenBlock({ instance }: { instance: SectionInstance }) {
  const { editor } = useSite()
  if (!editor?.editing) return null
  const name = instance.label || getBlock(instance.type)?.name || instance.type
  return (
    <div className="flex items-center justify-between gap-3 border-y border-dashed border-zinc-300 bg-zinc-100/80 px-4 py-2 font-sans text-xs text-zinc-500">
      <span className="flex items-center gap-2"><EyeOff className="size-3.5" aria-hidden /> Hidden: {name}</span>
      <button type="button" onClick={() => editor.blockAction(instance.id, "hide")} className="flex items-center gap-1 font-semibold text-sky-600 hover:underline">
        <Eye className="size-3.5" aria-hidden /> Show
      </button>
    </div>
  )
}

/** Drop target and "+" between sections (editor only). */
export function InsertPoint({ index }: { index: number }) {
  const { editor } = useSite()
  const { setNodeRef, isOver } = useDroppable({ id: `insert:${index}`, data: { kind: "insert", index } })
  if (!editor?.editing) return null
  return (
    <div ref={setNodeRef} className={cn("group/insert relative z-20 font-sans", editor.dragging ? "-my-3 h-6" : "-my-2 h-4")}>
      <div className={cn("absolute inset-x-0 top-1/2 -translate-y-1/2 transition-all", isOver ? "h-1 bg-sky-500" : editor.dragging ? "h-0.5 bg-sky-500/30" : "h-px bg-transparent group-hover/insert:bg-sky-500/60")} />
      {isOver && <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">Drop here</span>}
      {!editor.dragging && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); editor.openInsert(index) }}
          aria-label="Add a section here"
          title="Add a section here"
          className="absolute top-1/2 left-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-sky-500 text-white opacity-0 shadow transition-opacity group-hover/insert:opacity-100 focus-visible:opacity-100"
        >
          <Plus className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
