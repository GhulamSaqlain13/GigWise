"use client"

import type { MouseEvent, ReactNode } from "react"
import { useDroppable } from "@dnd-kit/core"
import { sanitizeColumns, type ElementNode } from "@/lib/portfolio/blocks"
import { cn } from "@/lib/utils"
import { SocialLinks } from "../site/bits"
import { useSite } from "../site/context"
import { Editable } from "../site/editable"
import { MediaView } from "../site/media"
import type { TemplateKit } from "../templates/types"
import { Action, EmptyHint, type BlockProps } from "./shared"

const align = { start: "text-left justify-start", center: "text-center justify-center", end: "text-right justify-end" }
const tone = { default: "", muted: "text-(--pf-muted)", accent: "text-(--pf-accent)" }
const weight = { regular: "font-normal", medium: "font-medium", bold: "font-semibold" }
const headingSize = { sm: "fs-20", md: "fs-28", lg: "fs-[clamp(2rem,4cqi,3rem)]", xl: "fs-[clamp(2.5rem,6cqi,4.5rem)]" }
const textSize = { sm: "fs-14", md: "fs-17", lg: "fs-20", xl: "fs-24" }
const spacer = { sm: "h-4", md: "h-10", lg: "h-20", xl: "h-32" }

export function ElementView({ el, blockId, kit }: { el: ElementNode; blockId: string; kit: TemplateKit }) {
  const { editor } = useSite()
  const path = `element:${blockId}:${el.id}`
  let body: ReactNode
  switch (el.kind) {
    case "heading":
      body = <h3 className={cn("pf-heading leading-tight tracking-tight", headingSize[el.size], weight[el.weight], align[el.align], tone[el.tone])}><Editable path={path} value={el.text} placeholder="Heading" /></h3>
      break
    case "text":
      body = <p className={cn("leading-relaxed whitespace-pre-line", textSize[el.size], weight[el.weight], align[el.align], tone[el.tone])}><Editable path={path} value={el.text} multiline placeholder="Paragraph" /></p>
      break
    case "button":
      body = <div className={cn("flex", align[el.align])}><Action url={el.url} className={el.variant === "secondary" ? kit.secondary : kit.primary}><Editable path={path} value={el.text} placeholder="Button" /></Action></div>
      break
    case "image":
    case "video":
    case "embed":
      body = el.media?.src ? <MediaView media={el.media} className="rounded-(--pf-radius)" /> : <EmptyHint>Choose {el.kind === "image" ? "an image" : "a video or embed link"} in the panel.</EmptyHint>
      break
    case "divider":
      body = <hr className="border-(--pf-border)" />
      break
    case "spacer":
      body = <div aria-hidden className={spacer[el.size]} />
      break
    case "social":
      body = <SocialLinks className={cn("fs-16", align[el.align])} />
      break
  }
  if (!editor?.editing) return <div>{body}</div>
  const selected = editor.selectedElement === el.id
  return (
    <div
      data-element={el.id}
      onClick={(e: MouseEvent) => {
        e.stopPropagation()
        editor.select({ kind: "element", blockId, elementId: el.id })
      }}
      className={cn("rounded-[4px] outline-offset-4 hover:outline-1 hover:outline-dashed hover:outline-sky-500", selected && "outline-2! outline-solid! outline-sky-500!")}
    >
      {body}
    </div>
  )
}

/** A column that accepts dropped elements (editor only). */
function DropColumn({ blockId, index, children }: { blockId: string; index: number; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: `col:${blockId}:${index}`, data: { kind: "column", blockId, column: index } })
  return (
    <div ref={setNodeRef} className={cn("min-h-24 space-y-5 rounded-[6px] p-1 transition-colors", isOver && "bg-sky-500/10 outline-2 outline-dashed outline-sky-500")}>
      {children}
    </div>
  )
}

export function ColumnsBlock({ instance, kit }: BlockProps) {
  const { editor } = useSite()
  const count = Math.max(1, Math.min(3, Number(instance.variant) || 1))
  const columns = sanitizeColumns(instance.data.columns)
  const cols = Array.from({ length: count }, (_, i) => columns[i] ?? [])
  const grid = count === 3 ? "@4xl:grid-cols-3" : count === 2 ? "@3xl:grid-cols-2" : ""
  return (
    <kit.Section id={instance.id} className="py-12 @4xl:py-16">
      <div className={cn("grid items-start gap-8 @4xl:gap-12", grid)}>
        {cols.map((col, i) => {
          const els = col.map((el) => <ElementView key={el.id} el={el} blockId={instance.id} kit={kit} />)
          return editor?.editing ? (
            <DropColumn key={i} blockId={instance.id} index={i}>
              {els.length ? els : <EmptyHint>Drag elements here, or add them from the panel.</EmptyHint>}
            </DropColumn>
          ) : <div key={i} className="space-y-5">{els}</div>
        })}
      </div>
    </kit.Section>
  )
}
