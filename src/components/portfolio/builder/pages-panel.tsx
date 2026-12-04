"use client"

import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { ArrowDown, ArrowUp, Eye, EyeOff, FileText, GripVertical, Home, Lock, Plus } from "lucide-react"
import { getBlock } from "@/lib/portfolio/blocks"
import { blockAction } from "@/lib/portfolio/editing"
import type { EditablePage, PageId, SectionInstance } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { currentPage, useEditor } from "./store"

const pageList: [PageId, string][] = [["home", "Home"], ["work", "Work"], ["about", "About"], ["services", "Services"], ["contact", "Contact"]]

export function PagesPanel() {
  const doc = useEditor((s) => s.doc)
  const route = useEditor((s) => s.route)
  const setRoute = useEditor((s) => s.setRoute)
  const set = useEditor((s) => s.set)
  const page = currentPage(route)
  const active = route.page === "project" ? "work" : route.page

  return (
    <div className="space-y-5 p-3">
      <ul className="space-y-1" aria-label="Pages">
        {pageList.map(([id, fallback]) => {
          const nav = id === "home" ? null : doc.design.nav[id]
          const label = nav?.label || fallback
          return (
            <li key={id}>
              <button type="button" onClick={() => setRoute({ page: id })} aria-current={active === id ? "page" : undefined}
                className={cn("flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-semibold transition-colors hover:bg-ink-100", active === id && "bg-sky-50 text-sky-900")}>
                {id === "home" ? <Home className="size-4 shrink-0" aria-hidden /> : <FileText className="size-4 shrink-0" aria-hidden />}
                <span className={cn("flex-1 truncate", nav && !nav.visible && "text-ink-400 line-through")}>{label}</span>
                {id === "work" && <span className="text-[10px] font-medium text-ink-400">template</span>}
              </button>
            </li>
          )
        })}
      </ul>

      {page ? (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-bold tracking-wider text-ink-500 uppercase">Sections on this page</p>
            <button type="button" onClick={() => set({ leftTab: "sections", insertAt: null })} className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline">
              <Plus className="size-3.5" aria-hidden /> Add
            </button>
          </div>
          <SectionList page={page} list={doc.design.pages[page]} />
        </div>
      ) : (
        <p className="rounded-lg bg-ink-25 p-3 text-xs leading-relaxed text-ink-soft">The Work page and case studies are arranged by the template from your projects. Click a project on the canvas to edit it.</p>
      )}
    </div>
  )
}

function SectionList({ page, list }: { page: EditablePage; list: SectionInstance[] }) {
  const sortable = list.filter((s) => s.type !== "hero").map((s) => s.id)
  return (
    <SortableContext items={sortable} strategy={verticalListSortingStrategy}>
      <ol className="space-y-1">
        {list.map((s, i) => <SectionRow key={s.id} instance={s} page={page} first={i <= (list[0]?.type === "hero" ? 1 : 0)} last={i === list.length - 1} />)}
      </ol>
      {list.length === 0 && <p className="rounded-lg border border-dashed p-3 text-center text-xs text-ink-soft">No sections yet. Add one from the Sections tab.</p>}
    </SortableContext>
  )
}

function SectionRow({ instance, first, last }: { instance: SectionInstance; page: EditablePage; first: boolean; last: boolean }) {
  const selection = useEditor((s) => s.selection)
  const select = useEditor((s) => s.select)
  const change = useEditor((s) => s.change)
  const locked = instance.type === "hero"
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: instance.id, disabled: locked, data: { kind: "sort" } })
  const name = instance.label || getBlock(instance.type)?.name || instance.type
  const selected = selection?.kind === "block" && selection.id === instance.id
  const act = (a: "up" | "down" | "hide") => change((d) => blockAction(d, instance.id, a).doc)
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("group flex items-center gap-1 rounded-lg border bg-card p-1 text-[13px]", selected && "border-sky-500 ring-1 ring-sky-500", isDragging && "z-10 opacity-80 shadow-lg")}
    >
      {locked ? (
        <span className="grid size-7 place-items-center text-ink-300" title="The hero always comes first"><Lock className="size-3.5" aria-hidden /></span>
      ) : (
        <button type="button" {...attributes} {...listeners} aria-label={`Reorder ${name}`} className="grid size-7 cursor-grab touch-none place-items-center rounded text-ink-400 hover:bg-ink-100 active:cursor-grabbing">
          <GripVertical className="size-4" aria-hidden />
        </button>
      )}
      <button type="button" onClick={() => select({ kind: "block", id: instance.id })} className={cn("min-w-0 flex-1 truncate py-1 text-left font-medium", !instance.visible && "text-ink-400 line-through")}>{name}</button>
      {!locked && (
        <>
          <button type="button" aria-label={`Move ${name} up`} disabled={first} onClick={() => act("up")} className="grid size-6 place-items-center rounded text-ink-400 opacity-0 group-hover:opacity-100 hover:bg-ink-100 focus-visible:opacity-100 disabled:opacity-0!"><ArrowUp className="size-3.5" aria-hidden /></button>
          <button type="button" aria-label={`Move ${name} down`} disabled={last} onClick={() => act("down")} className="grid size-6 place-items-center rounded text-ink-400 opacity-0 group-hover:opacity-100 hover:bg-ink-100 focus-visible:opacity-100 disabled:opacity-0!"><ArrowDown className="size-3.5" aria-hidden /></button>
        </>
      )}
      <button type="button" aria-label={instance.visible ? `Hide ${name}` : `Show ${name}`} onClick={() => act("hide")} className="grid size-6 place-items-center rounded text-ink-400 hover:bg-ink-100">
        {instance.visible ? <Eye className="size-3.5" aria-hidden /> : <EyeOff className="size-3.5" aria-hidden />}
      </button>
    </li>
  )
}
