"use client"

import { useState, type ReactNode } from "react"
import { ArrowDown, ArrowUp, Copy, MousePointerClick, RotateCcw, Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/app/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { blockFields, getBlock, isBuiltIn, type ElementNode } from "@/lib/portfolio/blocks"
import { blockAction, findBlock, findElement, moveElement, removeElement, resetBlock, updateBlock, updateElement } from "@/lib/portfolio/editing"
import type { BlockBackground, BlockSpace, PortfolioContent, SectionId, SectionInstance } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import {
  ContactEditor, ExperienceEditor, FaqEditor, ProcessEditor, ProfileEditor, ProjectsEditor, ServicesEditor, SkillsEditor, StatsEditor, TestimonialsEditor,
  type EditorProps,
} from "../editor/content-editors"
import { Area, Check, MediaField, Segmented, Text } from "../editor/fields"
import { SchemaForm } from "./schema-form"
import { useEditor } from "./store"

function useContentSetter() {
  const change = useEditor((s) => s.change)
  return (patch: Partial<PortfolioContent>, key?: string) =>
    change((d) => ({ ...d, content: { ...d.content, ...patch } }), key ?? `content:${Object.keys(patch).join(",")}`)
}

export function PropertiesPanel() {
  const selection = useEditor((s) => s.selection)
  if (!selection) return <PageSettings />
  if (selection.kind === "block") return <BlockSettings key={selection.id} id={selection.id} />
  if (selection.kind === "element") return <ElementSettings key={selection.elementId} blockId={selection.blockId} elementId={selection.elementId} />
  return <ItemSettings id={selection.id} />
}

function Header({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2 border-b px-4 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-bold">{title}</p>
        {subtitle && <p className="truncate text-[11px] text-ink-soft">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

function PageSettings() {
  const route = useEditor((s) => s.route)
  const doc = useEditor((s) => s.doc)
  const change = useEditor((s) => s.change)
  const setContent = useContentSetter()
  const page = route.page === "project" ? "work" : route.page
  const seo = doc.content.seo
  return (
    <div>
      <Header title="Page settings" subtitle={page === "home" ? "Homepage" : `${page[0].toUpperCase()}${page.slice(1)} page`} />
      <div className="space-y-5 p-4">
        <div className="flex gap-3 rounded-xl bg-sky-50 p-3 text-xs leading-relaxed text-sky-900">
          <MousePointerClick className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>Click any section on the canvas to edit it. Click any heading or text to change it in place. Drag sections from the Sections tab to add them.</p>
        </div>
        {page !== "home" && (
          <div className="space-y-3">
            <Text label="Name in navigation" value={doc.design.nav[page].label} max={30} onChange={(label) => change((d) => ({ ...d, design: { ...d.design, nav: { ...d.design.nav, [page]: { ...d.design.nav[page], label } } } }), `nav:${page}`)} />
            <Check label="Show this page" hint="Hidden pages disappear from the navigation and can't be visited." checked={doc.design.nav[page].visible} onChange={(visible) => change((d) => ({ ...d, design: { ...d.design, nav: { ...d.design.nav, [page]: { ...d.design.nav[page], visible } } } }))} />
          </div>
        )}
        {(page === "work") && <p className="text-xs text-ink-soft">The Work page and case studies are laid out by the template from your projects. Edit projects by clicking them on the canvas.</p>}
        <div className="space-y-3 border-t pt-4">
          <p className="text-xs font-bold">Search & sharing (whole site)</p>
          <Text label="Site title" value={seo.title} max={70} hint={`${seo.title.length}/70`} onChange={(title) => setContent({ seo: { ...seo, title } }, "seo")} />
          <Area label="Search description" value={seo.description} max={170} onChange={(description) => setContent({ seo: { ...seo, description } }, "seo")} />
        </div>
      </div>
    </div>
  )
}

const backgrounds: [BlockBackground, string][] = [["default", "Default"], ["surface", "Subtle"], ["soft", "Tinted"], ["accent", "Accent"], ["inverse", "Inverted"]]
const spaces: [BlockSpace, string][] = [["none", "None"], ["sm", "S"], ["md", "M"], ["lg", "L"]]

const builtInEditors: Partial<Record<string, (p: EditorProps) => ReactNode>> = {
  hero: ProfileEditor, about: ProfileEditor, contact: ContactEditor, projects: ProjectsEditor, services: ServicesEditor, skills: SkillsEditor,
  stats: StatsEditor, testimonials: TestimonialsEditor, experience: ExperienceEditor, process: ProcessEditor, faq: FaqEditor,
}

function BlockSettings({ id }: { id: string }) {
  const doc = useEditor((s) => s.doc)
  const change = useEditor((s) => s.change)
  const select = useEditor((s) => s.select)
  const setContent = useContentSetter()
  const [confirm, setConfirm] = useState<"delete" | "reset" | null>(null)
  const found = findBlock(doc, id)
  if (!found) return <PageSettings />
  const block = found.block
  const def = getBlock(block.type)!
  const name = block.label || def.name
  const update = (patch: Partial<SectionInstance>, key?: string) => change((d) => updateBlock(d, id, patch), key)
  const Editor = builtInEditors[block.type]
  const headings = block.type !== "hero" && isBuiltIn(block.type) ? doc.content.headings[block.type as SectionId] ?? {} : null
  const setHeading = (field: "eyebrow" | "title" | "intro", v: string) =>
    setContent({ headings: { ...doc.content.headings, [block.type]: { ...headings, [field]: v } } }, `heading:${block.type}`)

  return (
    <div>
      <Header title={name} subtitle={def.builtIn ? "Uses your shared content" : def.category === "layout" ? "Layout" : "Section"}>
        <button type="button" title="Duplicate" aria-label="Duplicate section" disabled={def.unique || block.type === "hero"} onClick={() => change((d) => { const r = blockAction(d, id, "duplicate"); if (r.select) setTimeout(() => select({ kind: "block", id: r.select! })); return r.doc })} className="grid size-8 place-items-center rounded-md text-ink-500 hover:bg-ink-100 disabled:opacity-30"><Copy className="size-4" aria-hidden /></button>
        <button type="button" title="Delete" aria-label="Delete section" disabled={block.type === "hero"} onClick={() => setConfirm("delete")} className="grid size-8 place-items-center rounded-md text-ink-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"><Trash2 className="size-4" aria-hidden /></button>
      </Header>
      <Tabs defaultValue="content" className="gap-0">
        <div className="border-b px-3 py-2"><TabsList className="w-full"><TabsTrigger value="content">Content</TabsTrigger><TabsTrigger value="style">Style</TabsTrigger><TabsTrigger value="advanced">Advanced</TabsTrigger></TabsList></div>
        <TabsContent value="content" className="space-y-4 p-4">
          {def.builtIn && <p className="rounded-lg bg-ink-25 p-2.5 text-[11px] leading-relaxed text-ink-soft">This section shows your {def.content === "profile" ? "profile" : def.name.toLowerCase()} content. Changes appear everywhere it&apos;s used, and stay when you switch templates.</p>}
          {headings && (
            <div className="space-y-3 rounded-lg border p-3">
              <p className="text-xs font-bold">Heading</p>
              <Text label="Small label" value={headings.eyebrow ?? ""} max={60} placeholder="Template default" onChange={(v) => setHeading("eyebrow", v)} />
              <Text label="Heading" value={headings.title ?? ""} max={120} placeholder="Template default" onChange={(v) => setHeading("title", v)} />
              <Text label="Intro line" value={headings.intro ?? ""} max={300} placeholder="Template default" onChange={(v) => setHeading("intro", v)} />
            </div>
          )}
          {Editor ? <Editor content={doc.content} setContent={setContent} /> : (
            <SchemaForm blockId={id} fields={blockFields(def)} data={block.data} onChange={(patch, key) => update({ data: { ...block.data, ...patch } }, `data:${id}:${key}`)} />
          )}
        </TabsContent>
        <TabsContent value="style" className="space-y-5 p-4">
          {def.variants.length > 1 && (
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-ink-700">Layout</span>
              <div role="radiogroup" aria-label="Layout" className="grid grid-cols-2 gap-1.5">
                {def.variants.map(([value, label]) => (
                  <button key={value || "default"} type="button" role="radio" aria-checked={block.variant === value} onClick={() => update({ variant: value })}
                    className={cn("rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors", block.variant === value ? "border-sky-500 bg-sky-50 text-sky-900" : "hover:border-ink-300")}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-ink-700">Background color</span>
            <div role="radiogroup" aria-label="Background color" className="grid grid-cols-5 gap-1.5">
              {backgrounds.map(([value, label]) => (
                <button key={value} type="button" role="radio" aria-checked={block.style.background === value} onClick={() => update({ style: { ...block.style, background: value } })}
                  className={cn("rounded-lg border p-1 text-[10px] font-semibold", block.style.background === value ? "border-sky-500 ring-1 ring-sky-500" : "hover:border-ink-300")}>
                  <BackgroundSwatch mode={value} />
                  <span className="mt-1 block truncate">{label}</span>
                </button>
              ))}
            </div>
          </div>
          <Segmented label="Space above" value={block.style.spaceAbove} options={spaces} onChange={(spaceAbove) => update({ style: { ...block.style, spaceAbove } })} />
          <Segmented label="Space below" value={block.style.spaceBelow} options={spaces} onChange={(spaceBelow) => update({ style: { ...block.style, spaceBelow } })} />
          <Check label="Show this section" checked={block.visible} onChange={(visible) => update({ visible })} />
        </TabsContent>
        <TabsContent value="advanced" className="space-y-4 p-4">
          <Text label="Name in the editor" value={block.label} max={60} placeholder={def.name} onChange={(label) => update({ label }, `label:${id}`)} />
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-ink-700">Link to this section</span>
            <code className="block truncate rounded-md bg-ink-100 px-2.5 py-1.5 text-xs">#{def.builtIn ? block.type : block.id}</code>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setConfirm("reset")} disabled={def.builtIn}><RotateCcw data-icon="inline-start" /> Reset to default</Button>
          </div>
        </TabsContent>
      </Tabs>
      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm === "delete" ? `Delete “${name}”?` : `Reset “${name}”?`}
        description={confirm === "delete"
          ? def.builtIn ? "The section is removed from this page. Your content stays saved and can be shown again by adding the section back." : "This section and its content are removed. You can undo this."
          : "Its content, layout and colours go back to how they were when added. You can undo this."}
        confirmLabel={confirm === "delete" ? "Delete section" : "Reset section"}
        onConfirm={() => {
          if (confirm === "delete") { change((d) => blockAction(d, id, "delete").doc); select(null) }
          else change((d) => resetBlock(d, id))
        }}
      />
    </div>
  )
}

/** Schematic swatch (the real colours come from the theme and show on the canvas). */
function BackgroundSwatch({ mode }: { mode: BlockBackground }) {
  const cls = { default: "bg-white", surface: "bg-ink-100", soft: "bg-sky-100", accent: "bg-sky-500", inverse: "bg-ink-900" }[mode]
  return <span aria-hidden className={cn("block h-6 rounded-md ring-1 ring-black/10", cls)} />
}

function ItemSettings({ id }: { id: string }) {
  const doc = useEditor((s) => s.doc)
  const setContent = useContentSetter()
  const project = doc.content.projects.find((p) => p.id === id)
  return (
    <div>
      <Header title={project?.title || "Project"} subtitle="Project · shown on Work and in project sections" />
      <div className="p-4"><ProjectsEditor content={doc.content} setContent={setContent} openId={id} /></div>
    </div>
  )
}

const sizes: [ElementNode["size"], string][] = [["sm", "S"], ["md", "M"], ["lg", "L"], ["xl", "XL"]]

function ElementSettings({ blockId, elementId }: { blockId: string; elementId: string }) {
  const doc = useEditor((s) => s.doc)
  const change = useEditor((s) => s.change)
  const select = useEditor((s) => s.select)
  const el = findElement(doc, blockId, elementId)
  if (!el) return <PageSettings />
  const update = (patch: Partial<ElementNode>, key?: string) => change((d) => updateElement(d, blockId, elementId, patch), key)
  const textual = el.kind === "heading" || el.kind === "text" || el.kind === "button"
  return (
    <div>
      <Header title={el.kind === "text" ? "Paragraph" : el.kind[0].toUpperCase() + el.kind.slice(1)} subtitle="Element">
        <button type="button" title="Back to section" onClick={() => select({ kind: "block", id: blockId })} className="rounded-md px-2 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-50">Section</button>
      </Header>
      <div className="space-y-4 p-4">
        {textual && <Area label={el.kind === "button" ? "Label" : "Text"} value={el.text} max={2000} rows={el.kind === "text" ? 5 : 2} onChange={(text) => update({ text }, `el:${elementId}:text`)} />}
        {el.kind === "button" && (
          <>
            <Text label="Link" value={el.url} placeholder="https://… (empty = contact page)" onChange={(url) => update({ url }, `el:${elementId}:url`)} />
            <Segmented label="Style" value={el.variant} options={[["primary", "Main"], ["secondary", "Secondary"]]} onChange={(variant) => update({ variant })} />
          </>
        )}
        {(el.kind === "heading" || el.kind === "text") && (
          <>
            <Segmented label="Text size" value={el.size} options={sizes} onChange={(size) => update({ size })} />
            <Segmented label="Weight" value={el.weight} options={[["regular", "Regular"], ["medium", "Medium"], ["bold", "Bold"]]} onChange={(weight) => update({ weight })} />
            <Segmented label="Text color" value={el.tone} options={[["default", "Text"], ["muted", "Soft"], ["accent", "Accent"]]} onChange={(tone) => update({ tone })} />
          </>
        )}
        {(textual || el.kind === "social") && <Segmented label="Alignment" value={el.align} options={[["start", "Left"], ["center", "Center"], ["end", "Right"]]} onChange={(align) => update({ align })} />}
        {el.kind === "spacer" && <Segmented label="Height" value={el.size} options={sizes} onChange={(size) => update({ size })} />}
        {(el.kind === "image" || el.kind === "video" || el.kind === "embed") && (
          <MediaField label={el.kind === "image" ? "Image" : "Video or embed"} value={el.media} kinds={el.kind === "image" ? ["image"] : ["video", "embed"]} onChange={(media) => update({ media })} />
        )}
        <div className="flex flex-wrap gap-2 border-t pt-4">
          <Button size="sm" variant="outline" onClick={() => change((d) => moveElement(d, blockId, elementId, -1))}><ArrowUp data-icon="inline-start" /> Up</Button>
          <Button size="sm" variant="outline" onClick={() => change((d) => moveElement(d, blockId, elementId, 1))}><ArrowDown data-icon="inline-start" /> Down</Button>
          <Button size="sm" variant="outline" className="text-red-600" onClick={() => { change((d) => removeElement(d, blockId, elementId)); select({ kind: "block", id: blockId }) }}><Trash2 data-icon="inline-start" /> Delete</Button>
        </div>
      </div>
    </div>
  )
}

