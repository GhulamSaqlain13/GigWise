"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react"
import {
  DndContext, DragOverlay, KeyboardSensor, MeasuringStrategy, PointerSensor, closestCenter, pointerWithin, useDroppable, useSensor, useSensors,
  type CollisionDetection, type DragEndEvent, type DragStartEvent,
} from "@dnd-kit/core"
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import {
  ArrowLeft, Check, CloudOff, Eye, FileStack, History, Image as ImageIcon, LayoutGrid, Loader2, Monitor, MoreHorizontal, Palette, Pencil, Plus,
  Redo2, Rocket, Shapes, Smartphone, Tablet, Undo2,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import type { ElementKind } from "@/lib/portfolio/blocks"
import { applyText, blockAction, findBlock, moveBlock } from "@/lib/portfolio/editing"
import { routePath } from "@/lib/portfolio/routes"
import type { Portfolio, SiteRoute } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { MediaLibraryContext } from "../editor/fields"
import type { CanvasTarget, EditorBridge } from "../site/context"
import { DeviceFrame, devices, type Device } from "../site/device-frame"
import { PortfolioSite } from "../site/site"
import { insertElementSection, insertSection } from "./actions"
import { LibraryPanel } from "./library-panel"
import { AssetsPanel, ElementsPanel, MediaPanel, collectMedia } from "./misc-panels"
import { PagesPanel } from "./pages-panel"
import { PropertiesPanel } from "./properties"
import { PublishDialog, VersionsDialog } from "./publish"
import { useAddElement } from "./schema-form"
import { currentPage, useEditor, type LeftTab, type SaveState } from "./store"
import { ThemePanel } from "./theme-panel"

const tabs: { id: LeftTab; label: string; icon: typeof FileStack }[] = [
  { id: "pages", label: "Pages", icon: FileStack },
  { id: "sections", label: "Sections", icon: LayoutGrid },
  { id: "elements", label: "Elements", icon: Shapes },
  { id: "media", label: "Media", icon: ImageIcon },
  { id: "theme", label: "Theme", icon: Palette },
  { id: "assets", label: "Assets", icon: FileStack },
]
const deviceIcons = { desktop: Monitor, tablet: Tablet, mobile: Smartphone }

/** Full-screen visual editor for one portfolio. `save` persists the draft (debounced). */
export function Builder({ initial, save }: { initial: Portfolio; save: (p: Portfolio) => void }) {
  const init = useEditor((s) => s.init)
  const ready = useEditor((s) => s.doc?.id === initial.id)
  // Load once per visit; later `initial` updates are just our own autosaves coming back.
  const loaded = useRef(false)
  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    init(initial)
  }, [init, initial])
  if (!ready) return null
  return <Workspace save={save} />
}

function Workspace({ save }: { save: (p: Portfolio) => void }) {
  const doc = useEditor((s) => s.doc)
  const saveState = useEditor((s) => s.save)
  const setSave = useEditor((s) => s.setSave)
  const preview = useEditor((s) => s.preview)
  const sheet = useEditor((s) => s.sheet)
  const set = useEditor((s) => s.set)
  const [publishOpen, setPublishOpen] = useState(false)
  const [versionsOpen, setVersionsOpen] = useState(false)
  const media = useMemo(() => collectMedia(doc), [doc])

  // Debounced autosave; drag-and-drop and inline edits are already one history step each.
  useEffect(() => {
    if (saveState !== "pending") return
    const t = setTimeout(() => {
      try {
        save({ ...doc, updatedAt: new Date().toISOString() })
        setSave("saved")
      } catch {
        setSave("error")
      }
    }, 800)
    return () => clearTimeout(t)
  }, [doc, saveState, save, setSave])

  // Don't lose unsaved changes on tab close.
  useEffect(() => {
    if (saveState === "saved") return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [saveState])

  useShortcuts()

  return (
    <MediaLibraryContext value={media}>
      <DnD>
        <div className="fixed inset-0 flex flex-col bg-ink-100 font-sans text-ink-900">
          <Toolbar onPublish={() => setPublishOpen(true)} onVersions={() => setVersionsOpen(true)} />
          <div className="flex min-h-0 flex-1">
            {!preview && (
              <aside aria-label="Add and organise" className="hidden w-[340px] shrink-0 border-r bg-white lg:flex">
                <LeftPanel />
              </aside>
            )}
            <main className="flex min-w-0 flex-1 flex-col">
              <Canvas />
            </main>
            {!preview && (
              <aside aria-label="Properties" className="hidden w-[330px] shrink-0 overflow-y-auto border-l bg-white xl:block">
                <PropertiesPanel />
              </aside>
            )}
          </div>
          {!preview && <MobileBar />}
        </div>
        <Sheet open={sheet === "left"} onOpenChange={(o) => set({ sheet: o ? "left" : null })}>
          <SheetContent side="left" className="w-[340px] gap-0 p-0 sm:max-w-[340px]">
            <SheetTitle className="sr-only">Editor tools</SheetTitle>
            <LeftPanel />
          </SheetContent>
        </Sheet>
        <Sheet open={sheet === "right"} onOpenChange={(o) => set({ sheet: o ? "right" : null })}>
          <SheetContent side="right" className="w-[360px] gap-0 overflow-y-auto p-0 sm:max-w-[360px]">
            <SheetTitle className="sr-only">Properties</SheetTitle>
            <PropertiesPanel />
          </SheetContent>
        </Sheet>
        <PublishDialog open={publishOpen} onOpenChange={setPublishOpen} />
        <VersionsDialog open={versionsOpen} onOpenChange={setVersionsOpen} />
      </DnD>
    </MediaLibraryContext>
  )
}

function LeftPanel() {
  const tab = useEditor((s) => s.leftTab)
  const set = useEditor((s) => s.set)
  return (
    <div className="flex h-full w-full min-w-0">
      <nav aria-label="Editor tools" className="flex w-[64px] shrink-0 flex-col gap-1 border-r bg-ink-25 p-1.5">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => set({ leftTab: id })}
            className="flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] font-semibold text-ink-500 hover:bg-ink-100 hover:text-ink-900 aria-pressed:bg-white aria-pressed:text-sky-700 aria-pressed:shadow-sm">
            <Icon className="size-4.5" aria-hidden />{label}
          </button>
        ))}
      </nav>
      <div className="min-w-0 flex-1 overflow-y-auto">
        <h2 className="sticky top-0 z-10 border-b bg-white/95 px-3 py-2.5 text-sm font-bold backdrop-blur">{tabs.find((t) => t.id === tab)?.label}</h2>
        {tab === "pages" && <PagesPanel />}
        {tab === "sections" && <LibraryPanel />}
        {tab === "elements" && <ElementsPanel />}
        {tab === "media" && <MediaPanel />}
        {tab === "theme" && <ThemePanel />}
        {tab === "assets" && <AssetsPanel />}
      </div>
    </div>
  )
}

function SaveBadge({ state }: { state: SaveState }) {
  if (state === "error") return <span role="status" className="flex items-center gap-1 text-xs font-semibold text-red-600"><CloudOff className="size-3.5" aria-hidden /> Not saved: storage full</span>
  return (
    <span role="status" className="hidden items-center gap-1 text-xs text-ink-500 sm:flex">
      {state === "pending" ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Check className="size-3.5 text-primary" aria-hidden />}
      {state === "pending" ? "Saving…" : "Draft saved"}
    </span>
  )
}

function Toolbar({ onPublish, onVersions }: { onPublish: () => void; onVersions: () => void }) {
  const doc = useEditor((s) => s.doc)
  const save = useEditor((s) => s.save)
  const canUndo = useEditor((s) => s.past.length > 0)
  const canRedo = useEditor((s) => s.future.length > 0)
  const { undo, redo, set } = useEditor.getState()
  const device = useEditor((s) => s.device)
  const zoom = useEditor((s) => s.zoom)
  const preview = useEditor((s) => s.preview)
  const icon = "grid size-9 place-items-center rounded-lg text-ink-600 hover:bg-ink-100 hover:text-ink-900 disabled:opacity-30"
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-white px-2 sm:px-3">
      <Link href="/portfolio" className={icon} aria-label="Back to Portfolio Studio" title="Back to Portfolio Studio"><ArrowLeft className="size-4.5" aria-hidden /></Link>
      <div className="min-w-0 flex-1 sm:flex-none">
        <p className="truncate text-sm font-bold sm:max-w-[220px]">{doc.content.profile.name || "Untitled portfolio"}</p>
        <SaveBadge state={save} />
      </div>
      <div className="mx-auto hidden items-center gap-1 md:flex">
        <button type="button" className={icon} onClick={undo} disabled={!canUndo} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 className="size-4.5" aria-hidden /></button>
        <button type="button" className={icon} onClick={redo} disabled={!canRedo} aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Redo2 className="size-4.5" aria-hidden /></button>
        <span className="mx-1 h-6 w-px bg-ink-200" />
        <div role="group" aria-label="Preview size" className="flex rounded-[10px] bg-ink-100 p-0.5">
          {(Object.keys(devices) as Device[]).map((d) => {
            const Icon = deviceIcons[d]
            return (
              <button key={d} type="button" aria-pressed={device === d} title={`${devices[d].label} · ${devices[d].width}px`} aria-label={devices[d].label} onClick={() => set({ device: d })}
                className="grid size-8 place-items-center rounded-[8px] text-ink-500 aria-pressed:bg-white aria-pressed:text-ink-900 aria-pressed:shadow-sm"><Icon className="size-4" aria-hidden /></button>
            )
          })}
        </div>
        <select aria-label="Zoom" value={String(zoom)} onChange={(e) => set({ zoom: e.target.value === "fit" ? "fit" : Number(e.target.value) })} className="h-8 rounded-lg border bg-white px-2 text-xs font-medium">
          <option value="fit">Fit</option><option value="0.5">50%</option><option value="0.75">75%</option><option value="1">100%</option>
        </select>
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        <button type="button" className={cn(icon, "hidden sm:grid")} onClick={onVersions} aria-label="Versions" title="Versions"><History className="size-4.5" aria-hidden /></button>
        <Button size="sm" variant={preview ? "pine" : "outline"} onClick={() => set({ preview: !preview })} aria-pressed={preview}>
          {preview ? <><Pencil data-icon="inline-start" /> Edit</> : <><Eye data-icon="inline-start" /> Preview</>}
        </Button>
        <Button size="sm" variant="pine" onClick={onPublish}><Rocket data-icon="inline-start" /> <span className="hidden sm:inline">Publish</span></Button>
        <details className="relative sm:hidden">
          <summary className={cn(icon, "list-none [&::-webkit-details-marker]:hidden")} aria-label="More"><MoreHorizontal className="size-4.5" aria-hidden /></summary>
          <div className="absolute right-0 z-50 mt-1 w-44 rounded-xl border bg-white p-1 text-sm shadow-lg">
            <button type="button" onClick={undo} disabled={!canUndo} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-ink-100 disabled:opacity-40">Undo</button>
            <button type="button" onClick={redo} disabled={!canRedo} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-ink-100 disabled:opacity-40">Redo</button>
            <button type="button" onClick={onVersions} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-ink-100">Versions</button>
          </div>
        </details>
      </div>
    </header>
  )
}

function Canvas() {
  const doc = useEditor((s) => s.doc)
  const route = useEditor((s) => s.route)
  const device = useEditor((s) => s.device)
  const zoom = useEditor((s) => s.zoom)
  const preview = useEditor((s) => s.preview)
  const selection = useEditor((s) => s.selection)
  const dragging = useEditor((s) => s.dragging)
  const scroller = useRef<HTMLDivElement>(null)
  const { setNodeRef } = useDroppable({ id: "canvas", data: { kind: "canvas" } })

  const go = useCallback((r: SiteRoute, hash?: string) => {
    useEditor.getState().setRoute(r)
    requestAnimationFrame(() => {
      const el = hash ? scroller.current?.querySelector(`#${CSS.escape(hash)}`) : null
      if (el) el.scrollIntoView({ behavior: "smooth" })
      else scroller.current?.scrollTo({ top: 0 })
    })
  }, [])
  const href = useCallback((r: SiteRoute) => routePath(r, `/site/draft/${doc.id}`), [doc.id])

  const editor = useMemo<EditorBridge>(() => ({
    editing: !preview,
    selectedBlock: selection?.kind === "block" ? selection.id : selection?.kind === "element" ? selection.blockId : null,
    selectedElement: selection?.kind === "element" ? selection.elementId : null,
    dragging,
    select: (t: CanvasTarget) => useEditor.getState().select(t),
    editText: (path, value) => { useEditor.getState().change((d) => applyText(d, path, value)) },
    blockAction: (id, action) => {
      const st = useEditor.getState()
      let next: string | null | undefined
      st.change((d) => { const r = blockAction(d, id, action); next = r.select; return r.doc })
      if (next !== undefined) st.select(next ? { kind: "block", id: next } : null)
      if (action === "delete") toast("Section deleted", { action: { label: "Undo", onClick: () => useEditor.getState().undo() } })
    },
    openInsert: (index) => useEditor.getState().set({ insertAt: index, leftTab: "sections", sheet: window.innerWidth < 1024 ? "left" : null }),
  }), [preview, selection, dragging])

  // Links never take the editor away: while editing they select, in preview external links open in a new tab.
  function onClickCapture(e: MouseEvent) {
    const a = (e.target as HTMLElement).closest("a")
    if (!a) return
    const url = a.getAttribute("href") ?? ""
    if (/^(https?:|mailto:|tel:)/.test(url) || a.target === "_blank") {
      e.preventDefault()
      if (preview) window.open(url, "_blank", "noopener,noreferrer")
    }
  }

  return (
    <div ref={setNodeRef} className="flex min-h-0 flex-1 flex-col p-2 sm:p-4" onClickCapture={onClickCapture} onSubmitCapture={(e) => e.preventDefault()}>
      {preview && <p className="mb-2 text-center text-xs font-medium text-ink-500">Preview mode: the site works exactly as visitors see it. Press Edit to make changes.</p>}
      <DeviceFrame device={device} zoom={zoom === "fit" ? undefined : zoom} scrollerRef={scroller} className="min-h-0 flex-1">
        {(vh) => (
          <div onClick={(e) => { if (!preview && !(e.target as HTMLElement).closest("[data-block]")) useEditor.getState().select(null) }}>
            <PortfolioSite portfolio={doc} route={route} mode="editor" go={go} href={href} viewportHeight={vh} editor={editor} />
          </div>
        )}
      </DeviceFrame>
      {!currentPage(route) && !preview && <p className="mt-2 text-center text-xs text-ink-500">Work pages are generated from your projects. Click a project to edit it.</p>}
    </div>
  )
}

function MobileBar() {
  const selection = useEditor((s) => s.selection)
  const set = useEditor((s) => s.set)
  const item = (label: string, Icon: typeof Plus, onClick: () => void, disabled?: boolean) => (
    <button type="button" onClick={onClick} disabled={disabled} className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-semibold text-ink-600 disabled:opacity-40">
      <Icon className="size-5" aria-hidden />{label}
    </button>
  )
  return (
    <nav aria-label="Editor" className="flex shrink-0 border-t bg-white lg:hidden">
      {item("Pages", FileStack, () => set({ sheet: "left", leftTab: "pages" }))}
      {item("Add", Plus, () => set({ sheet: "left", leftTab: "sections" }))}
      {item("Edit", Pencil, () => set({ sheet: "right" }), !selection)}
      {item("Theme", Palette, () => set({ sheet: "left", leftTab: "theme" }))}
      <span className="xl:hidden" />
    </nav>
  )
}

/** Properties live in a sheet below xl; open it when something is selected on tablets. */
export function useAutoOpenProperties() {
  const selection = useEditor((s) => s.selection)
  useEffect(() => {
    if (selection && window.innerWidth >= 1024 && window.innerWidth < 1280) useEditor.getState().set({ sheet: "right" })
  }, [selection])
}

function useShortcuts() {
  useAutoOpenProperties()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)
      const mod = e.ctrlKey || e.metaKey
      const st = useEditor.getState()
      if (mod && e.key.toLowerCase() === "z" && !typing) { e.preventDefault(); if (e.shiftKey) st.redo(); else st.undo(); return }
      if (mod && e.key.toLowerCase() === "y" && !typing) { e.preventDefault(); st.redo(); return }
      if (typing) return
      if (e.key === "Escape") st.select(null)
      if ((e.key === "Delete" || e.key === "Backspace") && st.selection?.kind === "block") {
        const found = findBlock(st.doc, st.selection.id)
        if (found && found.block.type !== "hero") {
          e.preventDefault()
          st.change((d) => blockAction(d, found.block.id, "delete").doc)
          st.select(null)
          toast("Section deleted", { action: { label: "Undo", onClick: () => useEditor.getState().undo() } })
        }
      }
      if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown") && st.selection?.kind === "block") {
        e.preventDefault()
        const id = st.selection.id
        st.change((d) => blockAction(d, id, e.key === "ArrowUp" ? "up" : "down").doc)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
}

// ---------------------------------------------------------------------------
// Drag and drop
// ---------------------------------------------------------------------------

/** Sections drop into the nearest gap on the canvas; elements prefer a column under the pointer. */
const collision: CollisionDetection = (args) => {
  const kind = args.active.data.current?.kind
  if (kind === "sort") return closestCenter({ ...args, droppableContainers: args.droppableContainers.filter((c) => c.data.current?.kind === "sort") })
  const p = args.pointerCoordinates
  const canvas = args.droppableRects.get("canvas")
  if (!p || !canvas || p.x < canvas.left || p.x > canvas.right || p.y < canvas.top || p.y > canvas.bottom) return []
  if (kind === "new-element") {
    const cols = pointerWithin({ ...args, droppableContainers: args.droppableContainers.filter((c) => c.data.current?.kind === "column") })
    if (cols.length) return cols
  }
  let best: (typeof args.droppableContainers)[number] | null = null
  let dist = Infinity
  for (const c of args.droppableContainers) {
    if (c.data.current?.kind !== "insert") continue
    const r = args.droppableRects.get(c.id)
    if (!r) continue
    const d = Math.abs(r.top + r.height / 2 - p.y)
    if (d < dist) { dist = d; best = c }
  }
  return best ? [{ id: best.id, data: { droppableContainer: best, value: dist } }] : []
}

function DnD({ children }: { children: ReactNode }) {
  const set = useEditor((s) => s.set)
  const addToColumn = useAddElement()
  const [label, setLabel] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function onDragStart(e: DragStartEvent) {
    const d = e.active.data.current
    if (d?.kind === "new-block" || d?.kind === "new-element") { set({ dragging: true }); setLabel(String(d.name)) }
  }

  function onDragEnd(e: DragEndEvent) {
    set({ dragging: false })
    setLabel(null)
    const d = e.active.data.current
    const over = e.over?.data.current
    if (!d || !over) return
    const st = useEditor.getState()
    if (d.kind === "sort" && e.over && e.active.id !== e.over.id) {
      const page = currentPage(st.route)
      if (!page) return
      const to = st.doc.design.pages[page].findIndex((s) => s.id === e.over!.id)
      st.change((doc) => moveBlock(doc, String(e.active.id), to))
    } else if (d.kind === "new-block" && over.kind === "insert") {
      insertSection(String(d.type), undefined, Number(over.index))
    } else if (d.kind === "new-element") {
      if (over.kind === "column") addToColumn(String(over.blockId), Number(over.column), d.elementKind as ElementKind)
      else if (over.kind === "insert") insertElementSection(d.elementKind as ElementKind, Number(over.index))
    }
  }

  return (
    <DndContext sensors={sensors} collisionDetection={collision} measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => { set({ dragging: false }); setLabel(null) }}>
      {children}
      <DragOverlay dropAnimation={null}>
        {label && <div className="flex items-center gap-2 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-white shadow-xl"><Plus className="size-3.5" aria-hidden />{label}</div>}
      </DragOverlay>
    </DndContext>
  )
}

