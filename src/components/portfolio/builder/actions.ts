"use client"

import { toast } from "sonner"
import { canPlace, getBlock, newInstance, type ElementKind } from "@/lib/portfolio/blocks"
import { findBlock, insertBlock, insertElementBlock } from "@/lib/portfolio/editing"
import type { EditablePage, Portfolio } from "@/lib/portfolio/types"
import { currentPage, useEditor } from "./store"

/** Where "Add" puts a new section: the chosen gap, else after the selected section, else at the end. */
function targetIndex(doc: Portfolio, page: EditablePage, explicit: number | null | undefined) {
  const { insertAt, selection } = useEditor.getState()
  if (explicit !== undefined && explicit !== null) return explicit
  if (insertAt !== null) return insertAt
  if (selection?.kind === "block") {
    const found = findBlock(doc, selection.id)
    if (found && found.page === page) return found.index + 1
  }
  return doc.design.pages[page].length
}

export function whyNotPlaceable(type: string, page: EditablePage | null, doc: Portfolio): string | null {
  if (!page) return "Open Home, About, Services or Contact to add sections."
  const def = getBlock(type)
  if (!def) return "Unknown section."
  if (def.pages && !def.pages.includes(page)) return `Only available on the ${def.pages.join(", ")} page.`
  if (!canPlace(type, page, doc.design.pages[page])) return "Already on this page."
  return null
}

export function insertSection(type: string, variant?: string, index?: number | null) {
  const { doc, route, change, select, set } = useEditor.getState()
  const page = currentPage(route)
  const why = whyNotPlaceable(type, page, doc)
  if (why || !page) {
    toast.error(why ?? "Can't add here.")
    return
  }
  const block = newInstance(type, variant)
  const ok = change((d) => insertBlock(d, page, targetIndex(d, page, index), block))
  if (!ok) return
  set({ insertAt: null })
  select({ kind: "block", id: block.id })
  requestAnimationFrame(() => document.querySelector(`[data-block="${block.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }))
  toast.success(`${getBlock(type)?.name ?? "Section"} added`)
}

export function insertElementSection(kind: ElementKind, index?: number | null) {
  const { doc, route, change, select } = useEditor.getState()
  const page = currentPage(route)
  if (!page) {
    toast.error("Open Home, About, Services or Contact to add elements.")
    return
  }
  let target: { blockId: string; elementId: string } | null = null
  change((d) => {
    const r = insertElementBlock(d, page, targetIndex(doc, page, index), kind)
    if (!r) return null
    target = { blockId: r.blockId, elementId: r.elementId }
    return r.doc
  })
  if (target) select({ kind: "element", ...(target as { blockId: string; elementId: string }) })
}
