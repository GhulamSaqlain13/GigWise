"use client"

/* eslint-disable @next/next/no-img-element -- user media thumbnails */
import { useDraggable } from "@dnd-kit/core"
import { AtSign, FileText, Film, Heading, Image as ImageIcon, Link2, Minus, MoveVertical, Pilcrow, RectangleHorizontal, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { ELEMENT_KINDS, elementLabels, sanitizeColumns, sanitizeMedia, type ElementKind } from "@/lib/portfolio/blocks"
import type { Media, Portfolio } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { ListEditor, Text } from "../editor/fields"
import { insertElementSection } from "./actions"
import { useAddElement } from "./schema-form"
import { useEditor } from "./store"

const elementIcons: Record<ElementKind, typeof Heading> = {
  heading: Heading, text: Pilcrow, image: ImageIcon, video: Film, button: RectangleHorizontal,
  divider: Minus, spacer: MoveVertical, social: AtSign, embed: Link2,
}

export function ElementsPanel() {
  const selection = useEditor((s) => s.selection)
  const doc = useEditor((s) => s.doc)
  const addToColumn = useAddElement()
  // Clicking adds to the selected Columns section, otherwise to a new one after the selection.
  const target = (() => {
    if (selection?.kind === "element") return { blockId: selection.blockId, column: sanitizeColumns(findData(doc, selection.blockId)).findIndex((c) => c.some((e) => e.id === selection.elementId)) }
    if (selection?.kind === "block" && isColumns(doc, selection.id)) return { blockId: selection.id, column: 0 }
    return null
  })()
  return (
    <div className="p-3">
      <p className="mb-3 text-[11px] leading-relaxed text-ink-soft">
        Drag an element into a column, or between sections to start a new one. Elements snap into columns, so layouts stay tidy on phones.
      </p>
      <div className="grid grid-cols-3 gap-2">
        {ELEMENT_KINDS.map((k) => <ElementTile key={k} kind={k} onClick={() => (target ? addToColumn(target.blockId, Math.max(0, target.column), k) : insertElementSection(k))} />)}
      </div>
      <p className="mt-3 text-[11px] text-ink-soft">{target ? "Click adds to the selected column." : "Click adds a new section after the selected one."}</p>
    </div>
  )
}

function findData(doc: Portfolio, blockId: string) {
  for (const list of Object.values(doc.design.pages)) {
    const b = list.find((s) => s.id === blockId)
    if (b) return b.data.columns
  }
  return []
}
function isColumns(doc: Portfolio, id: string) {
  return Object.values(doc.design.pages).some((l) => l.some((s) => s.id === id && s.type === "columns"))
}

function ElementTile({ kind, onClick }: { kind: ElementKind; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `el:${kind}`, data: { kind: "new-element", elementKind: kind, name: elementLabels[kind] } })
  const Icon = elementIcons[kind]
  return (
    <button ref={setNodeRef} type="button" onClick={onClick} {...attributes} {...listeners}
      className={cn("flex touch-none flex-col items-center gap-1.5 rounded-xl border bg-card px-2 py-3 text-[11px] font-semibold hover:border-sky-400", isDragging && "opacity-40")}>
      <Icon className="size-5 text-ink-500" aria-hidden />
      {elementLabels[kind]}
    </button>
  )
}

/** Everything with a source in the portfolio, library first, de-duplicated. */
export function collectMedia(doc: Portfolio): Media[] {
  const c = doc.content
  const fromBlocks = Object.values(doc.design.pages).flat().flatMap((b) => {
    const out: unknown[] = []
    for (const v of Object.values(b.data)) {
      if (Array.isArray(v)) v.forEach((x) => x && typeof x === "object" && Object.values(x).forEach((y) => out.push(y)))
      else out.push(v)
    }
    return out.map(sanitizeMedia).filter((m): m is Media => m !== null)
  })
  const all = [...c.library, c.profile.photo, c.profile.heroMedia, ...c.projects.flatMap((p) => [p.cover, ...p.gallery]), ...fromBlocks]
  const seen = new Set<string>()
  return all.filter((m): m is Media => {
    if (!m || !m.src || seen.has(m.src)) return false
    seen.add(m.src)
    return true
  })
}

const MAX_BYTES = 1.5 * 1024 * 1024

export function MediaPanel() {
  const doc = useEditor((s) => s.doc)
  const change = useEditor((s) => s.change)
  const media = collectMedia(doc).filter((m) => m.kind !== "document")
  const inLibrary = new Set(doc.content.library.map((m) => m.src))

  function upload(files: FileList | null) {
    for (const file of Array.from(files ?? [])) {
      if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) { toast.error(`${file.name}: use PNG, JPG or WebP.`); continue }
      if (file.size > MAX_BYTES) { toast.error(`${file.name} is larger than 1.5 MB.`); continue }
      const reader = new FileReader()
      reader.onload = () => {
        const item: Media = { kind: "image", src: String(reader.result), alt: file.name.replace(/\.[a-z]+$/i, "").replace(/[-_]/g, " ") }
        change((d) => ({ ...d, content: { ...d.content, library: [item, ...d.content.library].slice(0, 60) } }))
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="p-3">
      <label className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 border-dashed bg-card px-3 py-5 text-center text-xs font-semibold text-ink-600 hover:border-sky-400">
        <Upload className="size-5 text-ink-400" aria-hidden />
        Upload images
        <span className="font-normal text-ink-soft">PNG, JPG or WebP up to 1.5 MB. Stored with this portfolio.</span>
        <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { upload(e.target.files); e.target.value = "" }} />
      </label>
      <p className="mt-4 mb-2 text-[11px] font-bold tracking-wider text-ink-500 uppercase">In this portfolio ({media.length})</p>
      <p className="mb-3 text-[11px] text-ink-soft">Pick any of these from an image field with “Choose from media library”.</p>
      <ul className="grid grid-cols-3 gap-2">
        {media.map((m, i) => (
          <li key={`${m.src.slice(0, 60)}-${i}`} className="group relative aspect-square overflow-hidden rounded-lg bg-ink-100 ring-1 ring-black/5">
            {m.kind === "image" ? <img src={m.src} alt={m.alt} className="size-full object-cover" /> : <span className="grid size-full place-items-center p-1 text-center text-[10px] text-ink-500">{m.alt || m.kind}</span>}
            {inLibrary.has(m.src) && (
              <button type="button" aria-label={`Remove ${m.alt || "image"} from library`} title="Remove from library"
                onClick={() => change((d) => ({ ...d, content: { ...d.content, library: d.content.library.filter((x) => x.src !== m.src) } }))}
                className="absolute top-1 right-1 grid size-6 place-items-center rounded-md bg-white/90 text-red-600 opacity-0 shadow group-hover:opacity-100 focus-visible:opacity-100">
                <Trash2 className="size-3.5" aria-hidden />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function AssetsPanel() {
  const doc = useEditor((s) => s.doc)
  const change = useEditor((s) => s.change)
  const docs = doc.content.library.filter((m) => m.kind === "document")
  const setDocs = (next: Media[]) => change((d) => ({ ...d, content: { ...d.content, library: [...d.content.library.filter((m) => m.kind !== "document"), ...next] } }), "assets:docs")
  const socials = doc.content.profile.socials
  return (
    <div className="space-y-5 p-3">
      <section>
        <p className="mb-1 text-[11px] font-bold tracking-wider text-ink-500 uppercase">Files</p>
        <p className="mb-2 text-[11px] text-ink-soft">CVs, PDFs and samples hosted elsewhere (Google Drive, Dropbox…). Use them in Downloadable samples or project links.</p>
        <ListEditor<Media & { id: string }>
          items={docs.map((m, i) => ({ ...m, id: `doc-${i}` }))}
          max={20}
          onChange={(items) => setDocs(items.map((m) => ({ kind: m.kind, src: m.src, alt: m.alt })))}
          create={() => ({ id: `doc-${docs.length}`, kind: "document", src: "", alt: "" })}
          summary={(m) => m.alt || m.src}
          addLabel="Add file link"
          fields={(m, u) => (
            <>
              <Text label="Title" value={m.alt} max={120} onChange={(alt) => u({ alt })} />
              <Text label="Link" value={m.src} placeholder="https://" onChange={(src) => u({ src })} hint="Must be a public https:// link." />
            </>
          )}
        />
        {docs.some((d) => d.src && !d.src.startsWith("https://")) && <p className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-700"><FileText className="size-3.5" aria-hidden /> Links must start with https://</p>}
      </section>
      <section>
        <p className="mb-1 text-[11px] font-bold tracking-wider text-ink-500 uppercase">Social & profile links</p>
        <ListEditor<(typeof socials)[number]>
          items={socials}
          max={8}
          onChange={(next) => change((d) => ({ ...d, content: { ...d.content, profile: { ...d.content.profile, socials: next } } }), "assets:socials")}
          create={() => ({ id: `ln-${Date.now().toString(36)}`, label: "", url: "" })}
          summary={(l) => l.label || l.url}
          addLabel="Add link"
          fields={(l, u) => (
            <>
              <Text label="Label" value={l.label} max={60} placeholder="e.g. LinkedIn, Fiverr" onChange={(label) => u({ label })} />
              <Text label="URL" value={l.url} placeholder="https://" onChange={(url) => u({ url })} />
            </>
          )}
        />
      </section>
    </div>
  )
}
