import { blockUid, canPlace, getBlock, newElement, newInstance, sanitizeColumns, type ElementKind, type ElementNode } from "./blocks"
import { EDITABLE_PAGES, SECTION_IDS, type EditablePage, type Portfolio, type SectionId, type SectionInstance } from "./types"

// Pure document operations used by the visual editor. Each returns a new
// Portfolio (never mutates), which keeps undo/redo a simple history of snapshots.

type Doc = Portfolio

export function findBlock(doc: Doc, id: string): { page: EditablePage; index: number; block: SectionInstance } | null {
  for (const page of EDITABLE_PAGES) {
    const index = doc.design.pages[page].findIndex((s) => s.id === id)
    if (index >= 0) return { page, index, block: doc.design.pages[page][index] }
  }
  return null
}

function setPage(doc: Doc, page: EditablePage, list: SectionInstance[]): Doc {
  return { ...doc, design: { ...doc.design, pages: { ...doc.design.pages, [page]: list } } }
}

const heroOffset = (list: SectionInstance[]) => (list[0]?.type === "hero" ? 1 : 0)

/** Insert at `index` (clamped below the hero). Returns null when the block can't go on this page. */
export function insertBlock(doc: Doc, page: EditablePage, index: number, block: SectionInstance): Doc | null {
  const list = doc.design.pages[page]
  if (!canPlace(block.type, page, list)) return null
  const at = Math.max(heroOffset(list), Math.min(index, list.length))
  return setPage(doc, page, [...list.slice(0, at), block, ...list.slice(at)])
}

/** Move a block to a new index on its page (the hero never moves). */
export function moveBlock(doc: Doc, id: string, toIndex: number): Doc {
  const found = findBlock(doc, id)
  if (!found || found.block.type === "hero") return doc
  const list = [...doc.design.pages[found.page]]
  list.splice(found.index, 1)
  const at = Math.max(heroOffset(list), Math.min(toIndex, list.length))
  list.splice(at, 0, found.block)
  return setPage(doc, found.page, list)
}

export function updateBlock(doc: Doc, id: string, patch: Partial<SectionInstance>): Doc {
  const found = findBlock(doc, id)
  if (!found) return doc
  return setPage(doc, found.page, doc.design.pages[found.page].map((s) => (s.id === id ? { ...s, ...patch } : s)))
}

export function blockAction(doc: Doc, id: string, action: "up" | "down" | "duplicate" | "hide" | "delete"): { doc: Doc; select?: string | null } {
  const found = findBlock(doc, id)
  if (!found) return { doc }
  const { page, index, block } = found
  const list = doc.design.pages[page]
  switch (action) {
    case "up": return { doc: moveBlock(doc, id, index - 1) }
    case "down": return { doc: moveBlock(doc, id, index + 1) }
    case "hide": return { doc: updateBlock(doc, id, { visible: !block.visible }) }
    case "delete":
      if (block.type === "hero") return { doc }
      return { doc: setPage(doc, page, list.filter((s) => s.id !== id)), select: null }
    case "duplicate": {
      if (getBlock(block.type)?.unique) return { doc }
      const copy = structuredClone(block)
      copy.id = blockUid("s")
      const withIds = { ...copy, data: reId(copy.data) }
      return { doc: setPage(doc, page, [...list.slice(0, index + 1), withIds, ...list.slice(index + 1)]), select: withIds.id }
    }
  }
}

/** Fresh ids for list items / elements inside copied data. */
function reId(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(data)) {
    if (k === "columns") out[k] = sanitizeColumns(v).map((col) => col.map((e) => ({ ...e, id: blockUid("e") })))
    else if (Array.isArray(v)) out[k] = v.map((x) => (x && typeof x === "object" && "id" in x ? { ...x, id: blockUid("i") } : x))
    else out[k] = v
  }
  return out
}

/** Restore a block's starting content, variant and style. */
export function resetBlock(doc: Doc, id: string): Doc {
  const found = findBlock(doc, id)
  if (!found) return doc
  const fresh = newInstance(found.block.type)
  return updateBlock(doc, id, { variant: fresh.variant, data: fresh.data, style: fresh.style })
}

function setDataPath(data: Record<string, unknown>, key: string, value: unknown): Record<string, unknown> {
  const [k, itemId, field] = key.split(".")
  if (!itemId) return { ...data, [k]: value }
  const list = Array.isArray(data[k]) ? (data[k] as Record<string, unknown>[]) : []
  return { ...data, [k]: list.map((x) => (x.id === itemId ? { ...x, [field]: value } : x)) }
}

/**
 * Apply an inline text edit from the canvas. Paths:
 *   profile.<field> · heading:<sectionType|blockId>:<eyebrow|title|intro> · data:<blockId>:<key[.itemId.field]> · element:<blockId>:<elementId>
 */
export function applyText(doc: Doc, path: string, value: string): Doc {
  if (path.startsWith("profile.")) {
    const field = path.slice(8)
    if (!["name", "headline", "intro", "primaryCta", "secondaryCta"].includes(field)) return doc
    return { ...doc, content: { ...doc.content, profile: { ...doc.content.profile, [field]: value.slice(0, field === "intro" ? 400 : 120) } } }
  }
  // "<kind>:<target>:<rest>" where rest may itself contain dots (list item paths).
  const first = path.indexOf(":")
  const second = path.indexOf(":", first + 1)
  if (first < 0 || second < 0) return doc
  const kind = path.slice(0, first)
  const target = path.slice(first + 1, second)
  const rest = path.slice(second + 1)
  if (kind === "heading") {
    const field = rest as "eyebrow" | "title" | "intro"
    if ((SECTION_IDS as readonly string[]).includes(target)) {
      const headings = { ...doc.content.headings, [target]: { ...doc.content.headings[target as SectionId], [field]: value.slice(0, 300) } }
      return { ...doc, content: { ...doc.content, headings } }
    }
    const found = findBlock(doc, target)
    return found ? updateBlock(doc, target, { data: { ...found.block.data, [field]: value.slice(0, 300) } }) : doc
  }
  if (kind === "data") {
    const found = findBlock(doc, target)
    return found ? updateBlock(doc, target, { data: setDataPath(found.block.data, rest, value.slice(0, 4000)) }) : doc
  }
  if (kind === "element") return updateElement(doc, target, rest, { text: value.slice(0, 2000) })
  return doc
}

// ---------------------------------------------------------------------------
// Elements inside a Columns block
// ---------------------------------------------------------------------------

function mapColumns(doc: Doc, blockId: string, fn: (cols: ElementNode[][]) => ElementNode[][]): Doc {
  const found = findBlock(doc, blockId)
  if (!found || found.block.type !== "columns") return doc
  return updateBlock(doc, blockId, { data: { ...found.block.data, columns: fn(sanitizeColumns(found.block.data.columns)) } })
}

export function addElement(doc: Doc, blockId: string, column: number, kind: ElementKind): { doc: Doc; id: string } {
  const el = newElement(kind)
  const next = mapColumns(doc, blockId, (cols) => {
    const out = cols.map((c) => [...c])
    while (out.length <= column) out.push([])
    out[column].push(el)
    return out
  })
  return { doc: next, id: el.id }
}

export function updateElement(doc: Doc, blockId: string, elementId: string, patch: Partial<ElementNode>): Doc {
  return mapColumns(doc, blockId, (cols) => cols.map((c) => c.map((e) => (e.id === elementId ? { ...e, ...patch } : e))))
}

export function removeElement(doc: Doc, blockId: string, elementId: string): Doc {
  return mapColumns(doc, blockId, (cols) => cols.map((c) => c.filter((e) => e.id !== elementId)))
}

export function moveElement(doc: Doc, blockId: string, elementId: string, dir: -1 | 1): Doc {
  return mapColumns(doc, blockId, (cols) =>
    cols.map((c) => {
      const i = c.findIndex((e) => e.id === elementId)
      const j = i + dir
      if (i < 0 || j < 0 || j >= c.length) return c
      const next = [...c]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    }),
  )
}

export function findElement(doc: Doc, blockId: string, elementId: string): ElementNode | null {
  const found = findBlock(doc, blockId)
  if (!found) return null
  return sanitizeColumns(found.block.data.columns).flat().find((e) => e.id === elementId) ?? null
}

/** Drop an element between sections: wrap it in a new one-column block. */
export function insertElementBlock(doc: Doc, page: EditablePage, index: number, kind: ElementKind): { doc: Doc; blockId: string; elementId: string } | null {
  const block = newInstance("columns", "1")
  const el = newElement(kind)
  block.data = { columns: [[el]] }
  const next = insertBlock(doc, page, index, block)
  return next ? { doc: next, blockId: block.id, elementId: el.id } : null
}
