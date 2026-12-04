"use client"

import { create } from "zustand"
import type { EditablePage, Portfolio, SiteRoute } from "@/lib/portfolio/types"
import type { Device } from "../site/device-frame"

export type Selection =
  | { kind: "block"; id: string }
  | { kind: "item"; collection: "projects"; id: string }
  | { kind: "element"; blockId: string; elementId: string }
  | null

export type LeftTab = "pages" | "sections" | "elements" | "media" | "theme" | "assets"
export type SaveState = "saved" | "pending" | "error"

const HISTORY_LIMIT = 100
/** Edits with the same key within this window form one undo step (typing, sliders). */
const COALESCE_MS = 1200

type EditorState = {
  doc: Portfolio
  past: Portfolio[]
  future: Portfolio[]
  lastKey: string | null
  lastAt: number
  save: SaveState
  route: SiteRoute
  selection: Selection
  device: Device
  zoom: "fit" | number
  preview: boolean
  leftTab: LeftTab
  /** Where the section library inserts (index on the current page); null = after selection / end. */
  insertAt: number | null
  dragging: boolean
  /** Mobile/tablet sheets. */
  sheet: "left" | "right" | null

  init: (doc: Portfolio) => void
  change: (fn: (doc: Portfolio) => Portfolio | null | undefined, key?: string) => boolean
  undo: () => void
  redo: () => void
  setSave: (s: SaveState) => void
  setRoute: (r: SiteRoute) => void
  select: (s: Selection) => void
  set: (patch: Partial<Pick<EditorState, "device" | "zoom" | "preview" | "leftTab" | "insertAt" | "dragging" | "sheet">>) => void
}

export const useEditor = create<EditorState>((set, get) => ({
  doc: null as unknown as Portfolio,
  past: [],
  future: [],
  lastKey: null,
  lastAt: 0,
  save: "saved",
  route: { page: "home" },
  selection: null,
  device: "desktop",
  zoom: "fit",
  preview: false,
  leftTab: "pages",
  insertAt: null,
  dragging: false,
  sheet: null,

  init: (doc) => set({ doc, past: [], future: [], lastKey: null, save: "saved", selection: null, route: { page: "home" }, preview: false, insertAt: null }),

  change: (fn, key) => {
    const { doc, past, lastKey, lastAt } = get()
    const next = fn(doc)
    if (!next || next === doc) return false
    const now = Date.now()
    const merge = key !== undefined && key === lastKey && now - lastAt < COALESCE_MS
    set({
      doc: next,
      past: merge ? past : [...past, doc].slice(-HISTORY_LIMIT),
      future: [],
      lastKey: key ?? null,
      lastAt: now,
      save: "pending",
    })
    return true
  },

  undo: () => {
    const { past, doc, future } = get()
    const prev = past.at(-1)
    if (!prev) return
    set({ doc: prev, past: past.slice(0, -1), future: [doc, ...future], lastKey: null, save: "pending" })
  },

  redo: () => {
    const { past, doc, future } = get()
    const next = future[0]
    if (!next) return
    set({ doc: next, past: [...past, doc], future: future.slice(1), lastKey: null, save: "pending" })
  },

  setSave: (save) => set({ save }),
  setRoute: (route) => set({ route, selection: null }),
  select: (selection) => set({ selection }),
  set: (patch) => set(patch),
}))

/** The editable page shown on the canvas (null on the template-made Work pages). */
export function currentPage(route: SiteRoute): EditablePage | null {
  return route.page === "home" || route.page === "about" || route.page === "services" || route.page === "contact" ? route.page : null
}
