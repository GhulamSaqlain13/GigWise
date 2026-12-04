"use client"

/* eslint-disable @next/next/no-img-element -- user media preview */
import { createContext, use, useId, useState, type ReactNode } from "react"
import { ArrowDown, ArrowUp, ChevronDown, FileText, Film, Image as ImageIcon, Link2, Music, Plus, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { controlClass } from "@/components/app/form-bits"
import { Button } from "@/components/ui/button"
import { RATIOS, type Media, type MediaKind, type Ratio } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { embedSrc } from "../site/media"

// Small, uncontrolled-free inputs for the portfolio editor. Every field is
// controlled by the draft so the live preview updates on each keystroke.

export const labelClass = "mb-1.5 block text-xs font-semibold text-ink-700"

export function Text({ label, value, onChange, max, placeholder, type = "text", hint }: {
  label: string; value: string; onChange: (v: string) => void; max?: number; placeholder?: string; type?: string; hint?: string
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <input id={id} type={type} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={controlClass} />
      {hint && <p className="mt-1 text-[11px] text-ink-soft">{hint}</p>}
    </div>
  )
}

export function Area({ label, value, onChange, max, rows = 3, hint, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; max?: number; rows?: number; hint?: string; placeholder?: string
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <textarea id={id} rows={rows} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(controlClass, "resize-y")} />
      <p className="mt-1 flex justify-between gap-2 text-[11px] text-ink-soft"><span>{hint}</span>{max && <span>{value.length}/{max}</span>}</p>
    </div>
  )
}

/** string[] edited as one item per line. */
export function Lines({ label, value, onChange, hint, rows = 3 }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string; rows?: number }) {
  const [text, setText] = useState(value.join("\n"))
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <textarea
        id={id}
        rows={rows}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))
        }}
        className={cn(controlClass, "resize-y")}
      />
      <p className="mt-1 text-[11px] text-ink-soft">{hint ?? "One per line."}</p>
    </div>
  )
}

/** string[] edited as comma-separated text. */
export function Tags({ label, value, onChange, hint }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string }) {
  const [text, setText] = useState(value.join(", "))
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <input
        id={id}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          onChange(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))
        }}
        className={controlClass}
      />
      <p className="mt-1 text-[11px] text-ink-soft">{hint ?? "Separate with commas."}</p>
    </div>
  )
}

export function Select<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={controlClass}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  )
}

export function Check({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[13px]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 accent-(--primary)" />
      <span><span className="font-medium">{label}</span>{hint && <span className="block text-[11px] text-ink-soft">{hint}</span>}</span>
    </label>
  )
}

export function SampleCheck({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return <Check label="Sample content" hint="Shown with a “Sample” label on your site. Untick only once this describes your real work." checked={checked} onChange={onChange} />
}

/** Segmented control for small option sets. */
export function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div role="radiogroup" aria-label={label} className="flex rounded-[10px] bg-ink-100 p-0.5">
        {options.map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
            className={cn("flex-1 rounded-[8px] px-2 py-1.5 text-xs font-semibold text-ink-500 transition-colors hover:text-ink-900", value === v && "bg-white text-ink-900 shadow-sm")}>
            {l}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Collapsible group in the editor panel. */
export function Group({ title, count, children, defaultOpen, badge }: { title: string; count?: number; children: ReactNode; defaultOpen?: boolean; badge?: ReactNode }) {
  return (
    <details open={defaultOpen} className="group rounded-xl border bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-[13px] font-bold [&::-webkit-details-marker]:hidden">
        <span className="flex-1">{title}</span>
        {badge}
        {count !== undefined && <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-500">{count}</span>}
        <ChevronDown className="size-4 text-ink-400 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="space-y-4 border-t px-4 py-4">{children}</div>
    </details>
  )
}

/**
 * Reorderable list of items, each expandable to its own fields.
 * Used for projects, services, testimonials and every other repeated block.
 */
export function ListEditor<T extends { id: string; sample?: boolean }>({ items, onChange, create, summary, fields, addLabel, max = 40, initialOpen }: {
  items: T[]
  onChange: (items: T[]) => void
  create: () => T
  summary: (item: T) => string
  fields: (item: T, update: (patch: Partial<T>) => void) => ReactNode
  addLabel: string
  max?: number
  /** Item to show expanded first (e.g. the project clicked on the canvas). */
  initialOpen?: string
}) {
  const [open, setOpen] = useState<string | null>(initialOpen ?? null)
  const update = (i: number, patch: Partial<T>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div className="space-y-2">
      {items.length === 0 && <p className="rounded-lg bg-ink-25 px-3 py-2.5 text-xs text-ink-soft">Nothing here yet. Empty sections stay hidden on your site.</p>}
      {items.map((item, i) => {
        const isOpen = open === item.id
        const name = summary(item) || "Untitled"
        return (
          <div key={item.id} className={cn("rounded-lg border bg-ink-25", isOpen && "bg-card")}>
            <div className="flex items-center gap-1 p-1 pl-3">
              <button type="button" onClick={() => setOpen(isOpen ? null : item.id)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left text-[13px] font-semibold">
                <ChevronDown className={cn("size-3.5 shrink-0 text-ink-400 transition-transform", isOpen && "rotate-180")} aria-hidden />
                <span className="truncate">{name}</span>
                {item.sample && <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">Sample</span>}
              </button>
              <IconButton label={`Move ${name} up`} onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp /></IconButton>
              <IconButton label={`Move ${name} down`} onClick={() => move(i, 1)} disabled={i === items.length - 1}><ArrowDown /></IconButton>
              <IconButton label={`Remove ${name}`} onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 /></IconButton>
            </div>
            {isOpen && <div className="space-y-4 border-t p-3">{fields(item, (patch) => update(i, patch))}</div>}
          </div>
        )
      })}
      {items.length < max && (
        <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => { const n = create(); onChange([...items, n]); setOpen(n.id) }}>
          <Plus data-icon="inline-start" /> {addLabel}
        </Button>
      )}
    </div>
  )
}

export function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}
      className="grid size-7 shrink-0 place-items-center rounded-md text-ink-500 hover:bg-ink-100 hover:text-ink-900 disabled:opacity-30 [&_svg]:size-3.5">
      {children}
    </button>
  )
}

/** Media already in the portfolio (and its library), offered by every media field. */
export const MediaLibraryContext = createContext<Media[]>([])

const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"]
const kindIcons: Record<MediaKind, typeof ImageIcon> = { image: ImageIcon, video: Film, audio: Music, embed: Link2, document: FileText }
const kindLabels: Record<MediaKind, string> = { image: "Image", video: "Video file", audio: "Audio file", embed: "Embed link", document: "Document" }
const kindHints: Record<MediaKind, string> = {
  image: "Upload (max 1.5 MB, stored in this browser) or paste an https:// image link.",
  video: "Link to an .mp4 or .webm file (https://).",
  audio: "Link to an .mp3, .m4a or .wav file (https://).",
  embed: "YouTube, Vimeo, Loom, Sketchfab (3D), Spotify or SoundCloud link.",
  document: "Link to a PDF or published document (https://).",
}

function readImage(file: File, done: (dataUrl: string) => void) {
  if (!IMAGE_TYPES.includes(file.type)) return toast.error("Choose a PNG, JPG or WebP image.")
  if (file.size > MAX_IMAGE_BYTES) return toast.error("Choose an image smaller than 1.5 MB.")
  const reader = new FileReader()
  reader.onload = () => done(String(reader.result))
  reader.readAsDataURL(file)
}

/** One media item: kind, source (upload or link), alt text, optional ratio. */
export function MediaField({ label, value, onChange, kinds = ["image", "video", "audio", "embed", "document"] }: {
  label: string
  value: Media | null
  onChange: (m: Media | null) => void
  kinds?: MediaKind[]
}) {
  const id = useId()
  const [kind, setKind] = useState<MediaKind>(value?.kind ?? kinds[0])
  const [picking, setPicking] = useState(false)
  const library = use(MediaLibraryContext).filter((m) => kinds.includes(m.kind) && m.src)
  const set = (patch: Partial<Media>) => onChange({ kind, src: "", alt: "", ...value, ...patch })
  const srcValid = !value?.src || value.src.startsWith("/") || value.src.startsWith("https://") || value.src.startsWith("data:image/")
  const embedValid = value?.kind !== "embed" || !value.src || embedSrc(value.src) !== null
  const Icon = kindIcons[value?.kind ?? kind]
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink-700">{label}</span>
        {value && <button type="button" onClick={() => onChange(null)} className="text-[11px] font-semibold text-red-600 hover:underline">Remove</button>}
      </div>
      <div className="mt-2 flex gap-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-md bg-ink-100 text-ink-400">
          {value?.kind === "image" && value.src ? <img src={value.src} alt="" className="size-full object-cover" /> : <Icon className="size-5" aria-hidden />}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          {kinds.length > 1 && (
            <select aria-label={`${label} type`} value={value?.kind ?? kind} onChange={(e) => { const k = e.target.value as MediaKind; setKind(k); if (value) onChange({ ...value, kind: k }) }} className={cn(controlClass, "h-8 py-0 text-xs")}>
              {kinds.map((k) => <option key={k} value={k}>{kindLabels[k]}</option>)}
            </select>
          )}
          <div className="flex gap-1.5">
            <input id={id} aria-label={`${label} link`} placeholder="https://…" value={value?.src.startsWith("data:") ? "Uploaded image" : value?.src ?? ""} readOnly={value?.src.startsWith("data:")}
              onChange={(e) => set({ src: e.target.value.trim() })} className={cn(controlClass, "h-8 text-xs")} />
            {(value?.kind ?? kind) === "image" && (
              <label className="grid h-8 w-9 shrink-0 cursor-pointer place-items-center rounded-md border bg-card text-ink-600 hover:bg-ink-50" title="Upload image">
                <Upload className="size-3.5" aria-hidden />
                <span className="sr-only">Upload image for {label}</span>
                <input type="file" accept={IMAGE_TYPES.join(",")} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) readImage(f, (src) => set({ kind: "image", src })); e.target.value = "" }} />
              </label>
            )}
          </div>
        </div>
      </div>
      <p className={cn("mt-2 text-[11px]", srcValid && embedValid ? "text-ink-soft" : "text-red-600")}>
        {!srcValid ? "Use an https:// link." : !embedValid ? "This link can't be embedded. Try a YouTube, Vimeo, Loom, Sketchfab, Spotify or SoundCloud link." : kindHints[value?.kind ?? kind]}
      </p>
      {library.length > 0 && (
        <button type="button" onClick={() => setPicking(!picking)} aria-expanded={picking} className="mt-2 text-[11px] font-semibold text-primary hover:underline">
          {picking ? "Close media library" : "Choose from media library"}
        </button>
      )}
      {picking && (
        <div className="mt-2 grid max-h-48 grid-cols-4 gap-1.5 overflow-y-auto rounded-md bg-ink-50 p-1.5">
          {library.map((m, i) => (
            <button key={`${m.src.slice(0, 80)}-${i}`} type="button" title={m.alt || "Media"} onClick={() => { onChange({ ...m }); setPicking(false) }}
              className="grid aspect-square place-items-center overflow-hidden rounded bg-ink-100 ring-1 ring-black/5 hover:ring-2 hover:ring-primary">
              {m.kind === "image" ? <img src={m.src} alt="" className="size-full object-cover" /> : <span className="px-1 text-[9px] text-ink-500">{m.alt || m.kind}</span>}
            </button>
          ))}
        </div>
      )}
      {value && (
        <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_110px]">
          <input aria-label={`${label} description`} placeholder="Describe it for screen readers" value={value.alt} maxLength={200} onChange={(e) => set({ alt: e.target.value })} className={cn(controlClass, "h-8 text-xs", !value.alt && "border-amber-400")} />
          <select aria-label={`${label} shape`} value={value.ratio ?? "auto"} onChange={(e) => set({ ratio: e.target.value as Ratio })} className={cn(controlClass, "h-8 py-0 text-xs")}>
            {RATIOS.map((r) => <option key={r} value={r}>{r === "auto" ? "Natural shape" : r.replace("/", ":")}</option>)}
          </select>
        </div>
      )}
    </div>
  )
}

/** A gallery: list of media items. */
export function MediaList({ label, value, onChange }: { label: string; value: Media[]; onChange: (v: Media[]) => void }) {
  return (
    <div className="space-y-2">
      <span className={labelClass}>{label}</span>
      {value.map((m, i) => (
        <MediaField key={i} label={`Item ${i + 1}`} value={m} onChange={(next) => onChange(next ? value.map((x, j) => (j === i ? next : x)) : value.filter((_, j) => j !== i))} />
      ))}
      {value.length < 24 && (
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, { kind: "image", src: "", alt: "" }])}>
          <Plus data-icon="inline-start" /> Add media
        </Button>
      )}
    </div>
  )
}
