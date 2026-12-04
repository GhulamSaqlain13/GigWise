import type { BlockStyle, EditablePage, Media, MediaKind, PortfolioContent, Ratio, SectionId, SectionInstance } from "./types"
import { RATIOS, SECTION_IDS } from "./types"

// Section registry. Built-in sections ("faq", "projects"…) are drawn by each
// template and fed by shared content. Library blocks ("pricing", "gallery"…)
// keep their own content in `data` and are drawn through the template's kit, so
// they take on the active theme. Adding a block = one entry here + a renderer in
// components/portfolio/blocks. No React here: safe on server and client.

export type FieldDef =
  | { key: string; label: string; kind: "text" | "textarea" | "url"; max: number; hint?: string; placeholder?: string }
  | { key: string; label: string; kind: "select"; options: [string, string][] }
  | { key: string; label: string; kind: "toggle"; hint?: string }
  | { key: string; label: string; kind: "media"; kinds: MediaKind[] }
  | { key: string; label: string; kind: "list"; fields: FieldDef[]; itemLabel: string; summary: string; max: number }
  | { key: string; label: string; kind: "elements" }

export type BlockCategory = "intro" | "work" | "skills" | "services" | "trust" | "content" | "contact" | "layout"

export const categoryLabels: Record<BlockCategory, string> = {
  intro: "Introduction",
  work: "Work & portfolio",
  skills: "Skills & experience",
  services: "Services & business",
  trust: "Trust & social proof",
  content: "Content & media",
  contact: "Contact & conversion",
  layout: "Layout & utility",
}

export type BlockDef = {
  type: string
  name: string
  description: string
  category: BlockCategory
  variants: [string, string][]
  /** Drawn by the template from shared content (not `data`). */
  builtIn?: boolean
  /** Shared content this built-in section shows (for the properties panel). */
  content?: keyof PortfolioContent | "profile"
  /** At most one per page. */
  unique?: boolean
  /** Pages it may be placed on (default: all). */
  pages?: EditablePage[]
  /** Has the standard small label / heading / intro fields. */
  headed?: boolean
  fields: FieldDef[]
  defaults: () => Record<string, unknown>
}

const t = (key: string, label: string, max = 120, extra: Partial<{ hint: string; placeholder: string }> = {}): FieldDef => ({ key, label, kind: "text", max, ...extra })
const ta = (key: string, label: string, max = 1200, hint?: string): FieldDef => ({ key, label, kind: "textarea", max, hint })
const url = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "url", max: 2000, hint, placeholder: "https://" })
const media = (key: string, label: string, kinds: MediaKind[] = ["image"]): FieldDef => ({ key, label, kind: "media", kinds })
const list = (key: string, label: string, itemLabel: string, summary: string, fields: FieldDef[], max = 12): FieldDef => ({ key, label, kind: "list", itemLabel, summary, fields, max })

let seq = 0
export const blockUid = (p = "b") => `${p}-${Date.now().toString(36)}${(++seq).toString(36)}${Math.random().toString(36).slice(2, 5)}`
const item = (o: Record<string, unknown>) => ({ id: blockUid("i"), ...o })

const builtIn = (type: SectionId | "hero", name: string, description: string, category: BlockCategory, content: BlockDef["content"], extra: Partial<BlockDef> = {}): BlockDef => ({
  type, name, description, category, content, builtIn: true, unique: true, variants: [], fields: [], defaults: () => ({}), ...extra,
})

export const blocks: BlockDef[] = [
  // Built-in, template-drawn sections (shared content).
  builtIn("hero", "Hero", "Your name, headline, introduction and main buttons.", "intro", "profile", { pages: ["home"] }),
  builtIn("about", "About me", "Your story and photo.", "intro", "profile"),
  builtIn("projects", "Featured projects", "Your projects in the template's project layout.", "work", "projects", {
    variants: [["", "Template default"], ["grid", "Grid"], ["list", "Index list"], ["masonry", "Masonry"], ["showcase", "Large showcase"]],
  }),
  builtIn("skills", "Skills & tools", "Grouped skills, tools and technologies.", "skills", "skills"),
  builtIn("experience", "Experience timeline", "Work history, education and certifications.", "skills", "experience"),
  builtIn("services", "Services", "What you offer, with deliverables and prices.", "services", "services"),
  builtIn("process", "How I work", "Your working process, step by step.", "services", "process"),
  builtIn("faq", "FAQ", "Questions clients ask before hiring you.", "services", "faqs"),
  builtIn("stats", "Statistics", "Highlights in numbers you can back up.", "trust", "stats"),
  builtIn("testimonials", "Testimonials", "Real feedback from clients.", "trust", "testimonials"),
  builtIn("contact", "Contact form", "Contact details, availability and a message form.", "contact", "profile"),

  // Library blocks (own content, drawn through the template kit).
  {
    type: "availability", name: "Availability banner", description: "A short note on when you can take new work.", category: "intro",
    variants: [["banner", "Banner"], ["card", "Card"]],
    fields: [t("text", "Message", 160), t("buttonLabel", "Button", 40)],
    defaults: () => ({ text: "Currently booking new projects.", buttonLabel: "Get in touch" }),
  },
  {
    type: "summary", name: "Professional summary", description: "A short statement of who you help and how.", category: "intro", headed: true,
    variants: [["statement", "Large statement"], ["columns", "Two columns"]],
    fields: [ta("body", "Text", 1600, "Leave a blank line between paragraphs.")],
    defaults: () => ({ eyebrow: "Summary", title: "What I do", body: "Write two or three sentences about the clients you help, the problems you solve and what working with you is like." }),
  },
  {
    type: "gallery", name: "Image gallery", description: "A grid of images, videos or embeds with captions.", category: "work", headed: true,
    variants: [["grid", "Grid"], ["masonry", "Masonry"], ["strip", "Scrolling strip"]],
    fields: [list("items", "Images", "Image", "caption", [media("media", "Media", ["image", "video", "embed"]), t("caption", "Caption", 160)], 24)],
    defaults: () => ({ eyebrow: "Gallery", title: "Selected images", items: [] }),
  },
  {
    type: "video", name: "Video showcase", description: "Feature a reel, walkthrough or talk.", category: "work", headed: true,
    variants: [["wide", "Wide"], ["split", "Video and text"]],
    fields: [media("media", "Video", ["video", "embed"]), ta("body", "Description", 800)],
    defaults: () => ({ eyebrow: "Showreel", title: "Watch the work", body: "", media: null }),
  },
  {
    type: "audio", name: "Audio showcase", description: "Play podcast clips, voice samples or music.", category: "work", headed: true,
    variants: [["list", "List"], ["grid", "Grid"]],
    fields: [list("items", "Tracks", "Track", "title", [t("title", "Title", 100), media("media", "Audio", ["audio", "embed"])], 12)],
    defaults: () => ({ eyebrow: "Listen", title: "Audio samples", items: [] }),
  },
  {
    type: "downloads", name: "Downloadable samples", description: "PDFs and documents visitors can open.", category: "work", headed: true,
    variants: [["list", "List"], ["cards", "Cards"]],
    fields: [list("items", "Files", "File", "title", [t("title", "Title", 100), ta("text", "Description", 240), url("url", "File link")], 12)],
    defaults: () => ({ eyebrow: "Samples", title: "Download work samples", items: [] }),
  },
  {
    type: "beforeAfter", name: "Before & after", description: "Compare two images with a slider.", category: "work", headed: true,
    variants: [["slider", "Slider"], ["side", "Side by side"]],
    fields: [media("before", "Before image"), media("after", "After image"), t("caption", "Caption", 200)],
    defaults: () => ({ eyebrow: "Before & after", title: "The difference", before: null, after: null, caption: "" }),
  },
  {
    type: "timeline", name: "Career milestones", description: "Key moments on a timeline.", category: "skills", headed: true,
    variants: [["line", "Line"], ["cards", "Cards"]],
    fields: [list("items", "Milestones", "Milestone", "title", [t("year", "Year or date", 30), t("title", "Title", 100), ta("text", "Details", 400)], 16)],
    defaults: () => ({ eyebrow: "Milestones", title: "Along the way", items: [item({ year: "Year", title: "A milestone", text: "Describe what happened and why it mattered." })] }),
  },
  {
    type: "awards", name: "Awards & certifications", description: "Recognition, certificates and achievements.", category: "skills", headed: true,
    variants: [["list", "List"], ["grid", "Grid"]],
    fields: [list("items", "Entries", "Entry", "title", [t("title", "Title", 100), t("issuer", "Issued by", 100), t("year", "Year", 20), url("url", "Link (optional)")], 16)],
    defaults: () => ({ eyebrow: "Recognition", title: "Awards & certifications", items: [] }),
  },
  {
    type: "pricing", name: "Pricing table", description: "Packages with prices and what's included.", category: "services", headed: true,
    variants: [["cards", "Cards"], ["table", "Compact list"]],
    fields: [list("tiers", "Packages", "Package", "name", [
      t("name", "Package name", 60), t("price", "Price", 40), t("period", "Per (optional)", 30, { placeholder: "e.g. per project" }),
      ta("text", "Description", 300), ta("features", "What's included", 800, "One per line."), t("buttonLabel", "Button", 40),
      { key: "highlight", label: "Highlight this package", kind: "toggle" },
    ], 4)],
    defaults: () => ({
      eyebrow: "Pricing", title: "Packages", intro: "Replace these with your own packages and prices.",
      tiers: [
        item({ name: "Starter", price: "Your price", period: "", text: "Who this package is for.", features: "First deliverable\nSecond deliverable", buttonLabel: "Get started", highlight: false }),
        item({ name: "Standard", price: "Your price", period: "", text: "Who this package is for.", features: "Everything in Starter\nAnother deliverable", buttonLabel: "Get started", highlight: true }),
        item({ name: "Premium", price: "Your price", period: "", text: "Who this package is for.", features: "Everything in Standard\nPriority support", buttonLabel: "Get started", highlight: false }),
      ],
    }),
  },
  {
    type: "cta", name: "Call to action", description: "A focused prompt to get in touch or book.", category: "services",
    variants: [["banner", "Banner"], ["split", "Split"], ["minimal", "Minimal"]],
    fields: [t("title", "Heading", 120), ta("text", "Text", 300), t("buttonLabel", "Button", 40), url("buttonUrl", "Button link", "Leave empty to link to your contact page.")],
    defaults: () => ({ title: "Have a project in mind?", text: "Tell me what you need and I'll reply with next steps.", buttonLabel: "Start a conversation", buttonUrl: "" }),
  },
  {
    type: "logos", name: "Client logos", description: "Names or logos of people you've worked with.", category: "trust", headed: true,
    variants: [["wall", "Wall"], ["strip", "Strip"]],
    fields: [list("items", "Clients", "Client", "name", [t("name", "Name", 60), media("logo", "Logo (optional)")], 24)],
    defaults: () => ({ eyebrow: "Clients", title: "Worked with", items: [] }),
  },
  {
    type: "badges", name: "Trust badges", description: "Certifications, guarantees or platform levels.", category: "trust",
    variants: [["row", "Row"], ["cards", "Cards"]],
    fields: [list("items", "Badges", "Badge", "label", [t("label", "Label", 60), t("text", "Detail", 120)], 8)],
    defaults: () => ({ items: [item({ label: "Your credential", text: "A short, verifiable detail." })] }),
  },
  {
    type: "richText", name: "Custom text", description: "Headings and paragraphs, written your way.", category: "content", headed: true,
    variants: [["narrow", "Reading width"], ["wide", "Wide"]],
    fields: [ta("body", "Text", 4000, "Leave a blank line between paragraphs.")],
    defaults: () => ({ eyebrow: "", title: "A heading", body: "Write anything here: a story, a statement or details about how you work." }),
  },
  {
    type: "imageText", name: "Image & text", description: "An image beside a heading, text and button.", category: "content",
    variants: [["imageLeft", "Image left"], ["imageRight", "Image right"]],
    fields: [media("media", "Image or video", ["image", "video", "embed"]), t("eyebrow", "Small label", 60), t("title", "Heading", 120), ta("body", "Text", 1200), t("buttonLabel", "Button (optional)", 40), url("buttonUrl", "Button link")],
    defaults: () => ({ media: null, eyebrow: "", title: "A heading for this story", body: "Describe the image: what it shows and why it matters.", buttonLabel: "", buttonUrl: "" }),
  },
  {
    type: "fullImage", name: "Full-width image", description: "One large image or video, edge to edge.", category: "content",
    variants: [["contained", "Contained"], ["bleed", "Edge to edge"]],
    fields: [media("media", "Image or video", ["image", "video", "embed"]), t("caption", "Caption", 200)],
    defaults: () => ({ media: null, caption: "" }),
  },
  {
    type: "quote", name: "Quote", description: "A statement or quote set large.", category: "content",
    variants: [["large", "Large"], ["card", "Card"]],
    fields: [ta("quote", "Quote", 400), t("author", "Attribution (optional)", 80), t("role", "Role (optional)", 100)],
    defaults: () => ({ quote: "Add a line that captures how you work or what you believe.", author: "", role: "" }),
  },
  {
    type: "articles", name: "Articles & blog", description: "Links to posts, articles or publications.", category: "content", headed: true,
    variants: [["list", "List"], ["cards", "Cards"]],
    fields: [list("items", "Articles", "Article", "title", [t("title", "Title", 140), t("source", "Where it was published", 80), t("date", "Date", 30), ta("text", "Summary", 300), url("url", "Link")], 12)],
    defaults: () => ({ eyebrow: "Writing", title: "Recent articles", items: [] }),
  },
  {
    type: "social", name: "Social links", description: "Your profiles from the contact settings.", category: "contact", headed: true,
    variants: [["row", "Row"], ["large", "Large links"]],
    fields: [],
    defaults: () => ({ eyebrow: "Elsewhere", title: "Find me online" }),
  },
  {
    type: "bookCall", name: "Book a call", description: "Send visitors to your scheduling link.", category: "contact",
    variants: [["card", "Card"], ["banner", "Banner"]],
    fields: [t("title", "Heading", 120), ta("text", "Text", 300), t("buttonLabel", "Button", 40), url("url", "Scheduling link", "Leave empty to use the booking link from your contact details.")],
    defaults: () => ({ title: "Book a free intro call", text: "Pick a time that suits you. We'll talk through your project and next steps.", buttonLabel: "Choose a time", url: "" }),
  },
  {
    type: "newsletter", name: "Newsletter", description: "Point visitors to your newsletter sign-up page.", category: "contact",
    variants: [["inline", "Inline"], ["card", "Card"]],
    fields: [t("title", "Heading", 120), ta("text", "Text", 300), t("buttonLabel", "Button", 40), url("url", "Sign-up page link", "Your Substack, Mailchimp or ConvertKit page. Gigwise doesn't collect emails.")],
    defaults: () => ({ title: "Get occasional updates", text: "Notes on new work and what I'm learning.", buttonLabel: "Subscribe", url: "" }),
  },
  {
    type: "columns", name: "Columns", description: "Build your own layout from headings, text, images and buttons.", category: "layout",
    variants: [["1", "One column"], ["2", "Two columns"], ["3", "Three columns"]],
    fields: [{ key: "columns", label: "Columns", kind: "elements" }],
    defaults: () => ({ columns: [[], []] }),
  },
  {
    type: "accordion", name: "Accordion", description: "Expandable panels for details.", category: "layout", headed: true,
    variants: [["lines", "Lines"], ["cards", "Cards"]],
    fields: [list("items", "Panels", "Panel", "title", [t("title", "Title", 120), ta("text", "Content", 1200)], 16)],
    defaults: () => ({ eyebrow: "", title: "Details", items: [item({ title: "A panel title", text: "Panel content." })] }),
  },
  {
    type: "tabs", name: "Tabs", description: "Switch between short pieces of content.", category: "layout", headed: true,
    variants: [["pills", "Pills"], ["underline", "Underline"]],
    fields: [list("items", "Tabs", "Tab", "title", [t("title", "Tab label", 40), ta("text", "Content", 1200)], 6)],
    defaults: () => ({ eyebrow: "", title: "", items: [item({ title: "First", text: "Content for the first tab." }), item({ title: "Second", text: "Content for the second tab." })] }),
  },
  {
    type: "buttons", name: "Button group", description: "A row of links or calls to action.", category: "layout",
    variants: [["start", "Left"], ["center", "Centered"]],
    fields: [list("items", "Buttons", "Button", "label", [t("label", "Label", 40), url("url", "Link", "Leave empty to link to your contact page."), { key: "style", label: "Style", kind: "select", options: [["primary", "Main"], ["secondary", "Secondary"]] }], 4)],
    defaults: () => ({ items: [item({ label: "Get in touch", url: "", style: "primary" })] }),
  },
  {
    type: "divider", name: "Divider", description: "A line between sections.", category: "layout",
    variants: [["line", "Line"], ["dots", "Dots"]],
    fields: [], defaults: () => ({}),
  },
  {
    type: "spacer", name: "Spacer", description: "Empty space between sections.", category: "layout",
    variants: [["sm", "Small"], ["md", "Medium"], ["lg", "Large"]],
    fields: [], defaults: () => ({}),
  },
]

const byType = new Map(blocks.map((b) => [b.type, b]))
export function getBlock(type: string): BlockDef | undefined {
  return byType.get(type)
}
export const isBuiltIn = (type: string) => type === "hero" || (SECTION_IDS as readonly string[]).includes(type)

export const defaultStyle = (): BlockStyle => ({ background: "default", spaceAbove: "none", spaceBelow: "none" })

export function newInstance(type: string, variant?: string, id = blockUid("s")): SectionInstance {
  const def = getBlock(type)
  return {
    id,
    type,
    variant: variant ?? def?.variants[0]?.[0] ?? "",
    visible: true,
    label: "",
    data: def?.defaults() ?? {},
    style: defaultStyle(),
  }
}

/** Can this block go on this page (respecting one-per-page sections)? */
export function canPlace(type: string, page: EditablePage, existing: SectionInstance[]) {
  const def = getBlock(type)
  if (!def) return false
  if (def.pages && !def.pages.includes(page)) return false
  if (def.unique && existing.some((s) => s.type === type)) return false
  return true
}

// ---------------------------------------------------------------------------
// Validation of block data (runs on every load and import)
// ---------------------------------------------------------------------------

const MEDIA_KINDS: MediaKind[] = ["image", "video", "audio", "embed", "document"]
const safeSrc = (v: unknown) =>
  typeof v === "string" && v.length <= 2_100_000 && (v.startsWith("/") || v.startsWith("https://") || /^data:image\/(png|jpe?g|webp);base64,/.test(v)) ? v : ""
const safeUrl = (v: unknown) =>
  typeof v === "string" && v.length <= 2000 && (v === "" || v.startsWith("/") || v.startsWith("https://") || v.startsWith("http://") || v.startsWith("mailto:")) ? v : ""
const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "")

export function sanitizeMedia(v: unknown): Media | null {
  if (!v || typeof v !== "object") return null
  const m = v as Record<string, unknown>
  const kind = MEDIA_KINDS.includes(m.kind as MediaKind) ? (m.kind as MediaKind) : null
  if (!kind) return null
  return {
    kind,
    src: safeSrc(m.src),
    alt: str(m.alt, 200),
    ...(m.poster ? { poster: safeSrc(m.poster) } : {}),
    ...((RATIOS as readonly string[]).includes(m.ratio as string) ? { ratio: m.ratio as Ratio } : {}),
    ...(m.caption ? { caption: str(m.caption, 200) } : {}),
  }
}

function sanitizeFields(fields: FieldDef[], raw: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const f of fields) {
    const v = raw[f.key]
    if (f.kind === "text" || f.kind === "textarea") out[f.key] = str(v, f.max)
    else if (f.kind === "url") out[f.key] = safeUrl(v)
    else if (f.kind === "toggle") out[f.key] = v === true
    else if (f.kind === "select") out[f.key] = f.options.some(([o]) => o === v) ? v : f.options[0][0]
    else if (f.kind === "media") out[f.key] = sanitizeMedia(v)
    else if (f.kind === "list") {
      out[f.key] = (Array.isArray(v) ? v : []).slice(0, f.max).flatMap((x) => {
        if (!x || typeof x !== "object") return []
        const r = x as Record<string, unknown>
        return [{ id: typeof r.id === "string" ? r.id.slice(0, 60) : blockUid("i"), ...sanitizeFields(f.fields, r) }]
      })
    } else if (f.kind === "elements") out[f.key] = sanitizeColumns(v)
  }
  return out
}

const headingFields: FieldDef[] = [t("eyebrow", "Small label", 60), t("title", "Heading", 120), ta("intro", "Intro line", 300)]

export function blockFields(def: BlockDef): FieldDef[] {
  return def.headed ? [...headingFields, ...def.fields] : def.fields
}

export function sanitizeData(type: string, raw: unknown): Record<string, unknown> {
  const def = getBlock(type)
  if (!def || def.builtIn) return {}
  return sanitizeFields(blockFields(def), raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {})
}

// ---------------------------------------------------------------------------
// Elements (inside a Columns block)
// ---------------------------------------------------------------------------

export const ELEMENT_KINDS = ["heading", "text", "image", "video", "button", "divider", "spacer", "social", "embed"] as const
export type ElementKind = (typeof ELEMENT_KINDS)[number]

export type ElementNode = {
  id: string
  kind: ElementKind
  text: string
  size: "sm" | "md" | "lg" | "xl"
  weight: "regular" | "medium" | "bold"
  align: "start" | "center" | "end"
  tone: "default" | "muted" | "accent"
  url: string
  variant: "primary" | "secondary"
  media: ReturnType<typeof sanitizeMedia>
}

export const elementLabels: Record<ElementKind, string> = {
  heading: "Heading", text: "Paragraph", image: "Image", video: "Video", button: "Button",
  divider: "Divider", spacer: "Spacer", social: "Social links", embed: "Embed",
}

export function newElement(kind: ElementKind): ElementNode {
  const base: ElementNode = { id: blockUid("e"), kind, text: "", size: "md", weight: "regular", align: "start", tone: "default", url: "", variant: "primary", media: null }
  if (kind === "heading") return { ...base, text: "A new heading", size: "lg", weight: "bold" }
  if (kind === "text") return { ...base, text: "Write something here." }
  if (kind === "button") return { ...base, text: "Get in touch" }
  if (kind === "image") return { ...base, media: { kind: "image", src: "", alt: "" } }
  if (kind === "video" || kind === "embed") return { ...base, media: { kind: "embed", src: "", alt: "" } }
  return base
}

const pick = <T extends string>(v: unknown, opts: readonly T[], d: T): T => (opts.includes(v as T) ? (v as T) : d)

function sanitizeElement(raw: unknown): ElementNode | null {
  if (!raw || typeof raw !== "object") return null
  const r = raw as Record<string, unknown>
  const kind = pick(r.kind, ELEMENT_KINDS, "text")
  return {
    id: typeof r.id === "string" ? r.id.slice(0, 60) : blockUid("e"),
    kind,
    text: str(r.text, 2000),
    size: pick(r.size, ["sm", "md", "lg", "xl"] as const, "md"),
    weight: pick(r.weight, ["regular", "medium", "bold"] as const, "regular"),
    align: pick(r.align, ["start", "center", "end"] as const, "start"),
    tone: pick(r.tone, ["default", "muted", "accent"] as const, "default"),
    url: safeUrl(r.url),
    variant: pick(r.variant, ["primary", "secondary"] as const, "primary"),
    media: sanitizeMedia(r.media),
  }
}

export function sanitizeColumns(v: unknown): ElementNode[][] {
  const cols = Array.isArray(v) ? v.slice(0, 3) : []
  const out = cols.map((c) => (Array.isArray(c) ? c.slice(0, 30).map(sanitizeElement).filter((e): e is ElementNode => e !== null) : []))
  return out.length ? out : [[]]
}
