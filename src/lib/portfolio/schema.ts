import { z } from "zod"
import { canPlace, defaultStyle, getBlock, newInstance, sanitizeData } from "./blocks"
import { DEFAULT_SUBPAGES, getTemplate } from "./templates"
import { getPalette } from "./themes"
import {
  EDITABLE_PAGES, FONT_IDS, RATIOS, SECTION_IDS, TEMPLATE_IDS,
  type Design, type EditablePage, type Portfolio, type PortfolioContent, type Profile, type SectionId, type SectionInstance, type TemplateId,
} from "./types"

// Validates portfolios read from storage or imported from JSON, and will
// validate API input once portfolios move to Supabase. Text limits keep the
// layouts intact; URLs are restricted to safe schemes.

const str = (max: number) => z.string().max(max).catch("")
const safeUrl = z
  .string()
  .max(2000)
  .refine((v) => v === "" || v.startsWith("/") || v.startsWith("https://") || v.startsWith("http://") || v.startsWith("mailto:"), "Use an https:// link")
  .catch("")
/** Media sources may also be local image data URLs (drafts only, ≤ ~1.5 MB). */
const mediaSrc = z
  .string()
  .max(2_100_000)
  .refine((v) => v.startsWith("/") || v.startsWith("https://") || /^data:image\/(png|jpe?g|webp);base64,/.test(v), "Unsupported media source")

const mediaSchema = z.object({
  kind: z.enum(["image", "video", "audio", "embed", "document"]),
  src: mediaSrc,
  alt: str(200),
  poster: mediaSrc.optional().catch(undefined),
  ratio: z.enum(RATIOS).optional().catch(undefined),
  caption: str(200).optional(),
})
const media = mediaSchema.nullable().catch(null)
/** Keeps the valid items and drops the rest, so one bad entry never empties a list. */
const list = <T extends z.ZodType>(item: T, max: number) =>
  z.array(z.unknown()).catch([]).transform((arr) =>
    arr.slice(0, max).flatMap((x) => {
      const r = item.safeParse(x)
      return r.success ? [r.data as z.output<T>] : []
    }),
  )
const id = z.string().min(1).max(60)
const link = z.object({ id, label: str(60), url: safeUrl })
const stat = z.object({ id, value: str(24), label: str(80), sample: z.boolean().optional() })

const profileSchema = z.object({
  name: str(90),
  headline: str(120),
  intro: str(400),
  bio: str(4000),
  location: str(80),
  email: z.union([z.literal(""), z.email()]).catch(""),
  phone: str(40),
  bookingUrl: safeUrl,
  availability: z.enum(["available", "limited", "booked"]).catch("available"),
  availabilityNote: str(120),
  photo: media,
  heroMedia: media,
  socials: list(link, 8),
  primaryCta: str(40),
  secondaryCta: str(40),
  trust: list(str(80), 6),
})

const contentSchema = z.object({
  profile: profileSchema,
  stats: list(stat, 8),
  skills: list(z.object({ id, name: str(60), items: list(str(60), 30) }), 8),
  services: list(
    z.object({ id, title: str(90), summary: str(500), deliverables: list(str(120), 12), price: str(40), turnaround: str(40), sample: z.boolean().optional() }),
    12,
  ),
  projects: list(
    z.object({
      id,
      slug: z.string().regex(/^[a-z0-9-]{1,80}$/),
      title: str(120),
      category: str(60),
      summary: str(400),
      year: str(12),
      client: str(80),
      role: str(80),
      cover: media,
      gallery: list(mediaSchema, 24),
      tags: list(str(40), 12),
      results: list(stat, 6),
      challenge: str(3000),
      approach: str(3000),
      outcome: str(3000),
      highlights: list(str(160), 10),
      links: list(link, 6),
      featured: z.boolean().catch(true),
      sample: z.boolean().optional(),
    }),
    40,
  ),
  experience: list(z.object({ id, kind: z.enum(["work", "education", "certification"]).catch("work"), title: str(100), org: str(100), period: str(40), summary: str(600), sample: z.boolean().optional() }), 20),
  process: list(z.object({ id, title: str(80), description: str(400) }), 8),
  testimonials: list(z.object({ id, quote: str(600), author: str(80), role: str(100), sample: z.boolean().optional() }), 12),
  faqs: list(z.object({ id, question: str(200), answer: str(1200) }), 16),
  headings: z.partialRecord(z.enum(SECTION_IDS), z.object({ eyebrow: str(60).optional(), title: str(120).optional(), intro: str(300).optional() })).catch({}),
  seo: z.object({ title: str(70), description: str(170) }).catch({ title: "", description: "" }),
  library: list(mediaSchema, 60),
})

const hexOrEmpty = z.union([z.literal(""), z.string().regex(/^#[0-9a-fA-F]{6}$/)]).catch("")
const space = z.enum(["none", "sm", "md", "lg"]).catch("none")

/** One placed section; unknown block types are dropped by `cleanPage`. */
const instanceSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.string().max(40),
  variant: z.string().max(40).catch(""),
  visible: z.boolean().catch(true),
  label: str(60),
  data: z.unknown(),
  style: z.object({ background: z.enum(["default", "surface", "soft", "accent", "inverse"]).catch("default"), spaceAbove: space, spaceBelow: space }).catch(defaultStyle()),
})

const navItem = z.object({ label: str(30), visible: z.boolean().catch(true) })
const navSchema = z.object({ work: navItem, about: navItem, services: navItem, contact: navItem }).catch(defaultNav())

const designSchema = z.object({
  template: z.enum(TEMPLATE_IDS),
  palette: str(40),
  accent: hexOrEmpty,
  background: hexOrEmpty,
  textColor: hexOrEmpty,
  headingFont: z.enum(FONT_IDS).catch("inter"),
  bodyFont: z.enum(FONT_IDS).catch("inter"),
  textScale: z.enum(["compact", "default", "large"]).catch("default"),
  corners: z.enum(["sharp", "soft", "round"]).catch("soft"),
  projectLayout: z.enum(["grid", "list", "masonry", "showcase"]).catch("grid"),
  imageTreatment: z.enum(["natural", "muted", "mono"]).catch("natural"),
  backgroundDetail: z.boolean().catch(true),
  animations: z.boolean().catch(true),
  pages: z.object({
    home: list(instanceSchema, 60),
    about: list(instanceSchema, 60),
    services: list(instanceSchema, 60),
    contact: list(instanceSchema, 60),
  }),
  nav: navSchema,
})

export const portfolioSchema = z.object({
  version: z.literal(3),
  id: z.string().max(60),
  slug: z.string().regex(/^[a-z0-9-]{0,60}$/).catch(""),
  createdAt: z.string().max(40).catch(""),
  updatedAt: z.string().max(40).catch(""),
  content: contentSchema,
  design: designSchema,
})

export const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])?$/

export function slugify(value: string, fallback = "portfolio") {
  const s = value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60)
  return s || fallback
}

export function defaultNav(): Design["nav"] {
  return { work: { label: "Work", visible: true }, about: { label: "About", visible: true }, services: { label: "Services", visible: true }, contact: { label: "Contact", visible: true } }
}

const builtInInstance = (type: string, visible = true): SectionInstance => ({ ...newInstance(type, undefined, `s-${type}`), visible })

/** Validated, de-duplicated sections for a page (hero pinned first on home). */
function cleanPage(page: EditablePage, list: SectionInstance[]): SectionInstance[] {
  const out: SectionInstance[] = []
  const ids = new Set<string>()
  for (const inst of list) {
    const def = getBlock(inst.type)
    if (!def || !canPlace(inst.type, page, out) || ids.has(inst.id)) continue
    ids.add(inst.id)
    const variant = def.variants.some(([v]) => v === inst.variant) ? inst.variant : def.variants[0]?.[0] ?? ""
    out.push({ ...inst, variant, data: sanitizeData(inst.type, inst.data) })
  }
  if (page === "home") {
    const hero = out.find((s) => s.type === "hero") ?? builtInInstance("hero")
    return [hero, ...out.filter((s) => s.type !== "hero")]
  }
  return out
}

function cleanPages(pages: Design["pages"]): Design["pages"] {
  return Object.fromEntries(EDITABLE_PAGES.map((p) => [p, cleanPage(p, pages[p])])) as Design["pages"]
}

/** The template's curated arrangement: home sections in its order, sub-pages from its defaults. */
export function templatePages(template: TemplateId): Design["pages"] {
  const meta = getTemplate(template)
  const sub = { ...DEFAULT_SUBPAGES, ...meta.pages }
  return {
    home: [builtInInstance("hero"), ...meta.sections.map((t) => builtInInstance(t))],
    about: sub.about.map((t) => builtInInstance(t)),
    services: sub.services.map((t) => builtInInstance(t)),
    contact: sub.contact.map((t) => builtInInstance(t)),
  }
}

export function templateDesign(template: TemplateId): Design {
  const meta = getTemplate(template)
  return {
    template,
    palette: meta.defaultPalette,
    accent: "",
    background: "",
    textColor: "",
    headingFont: meta.fonts.heading,
    bodyFont: meta.fonts.body,
    textScale: "default",
    corners: template === "lensfolio" || template === "wordfolio" ? "sharp" : template === "proassist" || template === "growthlab" ? "round" : "soft",
    projectLayout: meta.projectLayouts[0],
    imageTreatment: "natural",
    backgroundDetail: true,
    animations: true,
    pages: templatePages(template),
    nav: defaultNav(),
  }
}

/**
 * Switch template: keep all content, every page arrangement and nav labels;
 * take the new template's colours, fonts and layout defaults. Every section type
 * renders in every template, so nothing is dropped.
 */
export function switchTemplate(design: Design, template: TemplateId): Design {
  const next = templateDesign(template)
  return { ...next, pages: design.pages, nav: design.nav, animations: design.animations, textScale: design.textScale, imageTreatment: design.imageTreatment }
}

export function emptyProfile(): Profile {
  return {
    name: "", headline: "", intro: "", bio: "", location: "", email: "", phone: "", bookingUrl: "",
    availability: "available", availabilityNote: "", photo: null, heroMedia: null, socials: [],
    primaryCta: "Start a project", secondaryCta: "See my work", trust: [],
  }
}

export function emptyContent(): PortfolioContent {
  return {
    profile: emptyProfile(), stats: [], skills: [], services: [], projects: [], experience: [],
    process: [], testimonials: [], faqs: [], headings: {}, seo: { title: "", description: "" }, library: [],
  }
}

/** Parse anything from storage: current shape, or the v1 prototype shape. Returns null if unusable. */
export function normalizePortfolio(raw: unknown): Portfolio | null {
  if (!raw || typeof raw !== "object") return null
  const version = (raw as { version?: unknown }).version
  if (version === 3) {
    const parsed = portfolioSchema.safeParse(raw)
    if (!parsed.success) return null
    const p = parsed.data as Portfolio
    const palette = getPalette(p.design.template, p.design.palette).id
    return { ...p, design: { ...p.design, palette, pages: cleanPages(p.design.pages) } }
  }
  if (version === 2) return migrateV2(raw as Record<string, unknown>)
  return migrateV1(raw as Record<string, unknown>)
}

/** v2 kept one ordered list of home sections plus a hidden list. */
function migrateV2(old: Record<string, unknown>): Portfolio | null {
  const design = (old.design ?? {}) as Record<string, unknown>
  const template = (TEMPLATE_IDS as readonly string[]).includes(design.template as string) ? (design.template as TemplateId) : "devcraft"
  const order = (Array.isArray(design.sections) ? design.sections : []).filter((x): x is SectionId => (SECTION_IDS as readonly string[]).includes(x as string))
  const hidden = new Set(Array.isArray(design.hidden) ? (design.hidden as string[]) : [])
  const pages = templatePages(template)
  pages.home = [builtInInstance("hero"), ...order.map((t) => builtInInstance(t, !hidden.has(t)))]
  // Sections hidden site-wide in v2 also stay hidden on sub-pages.
  for (const p of ["about", "services", "contact"] as const) pages[p] = pages[p].map((s) => ({ ...s, visible: !hidden.has(s.type) }))
  return normalizePortfolio({
    ...old,
    version: 3,
    design: { ...templateDesign(template), ...design, template, pages, nav: defaultNav() },
  })
}

const v1Themes: Record<string, [TemplateId, string]> = {
  minimal: ["devcraft", "paper"],
  creative: ["studiocanvas", "cream"],
  dark: ["devcraft", "graphite"],
  blue: ["growthlab", "trust"],
  visual: ["lensfolio", "gallery"],
  editorial: ["wordfolio", "paper"],
}

function migrateV1(old: Record<string, unknown>): Portfolio | null {
  const s = (k: string) => (typeof old[k] === "string" ? (old[k] as string) : "")
  if (!s("id")) return null
  const [template, palette] = v1Themes[s("theme")] ?? ["devcraft", "paper"]
  const content = emptyContent()
  content.profile = {
    ...content.profile,
    name: s("name"),
    headline: s("role"),
    intro: s("bio"),
    bio: s("bio"),
    email: s("email"),
    photo: s("photo").startsWith("data:image/") ? { kind: "image", src: s("photo"), alt: `Portrait of ${s("name")}` } : null,
  }
  const skills = s("skills").split(",").map((x) => x.trim()).filter(Boolean)
  if (skills.length) content.skills = [{ id: "sk-1", name: "Skills", items: skills }]
  content.projects = [s("p1"), s("p2")].filter(Boolean).map((title, i) => ({
    id: `pr-${i + 1}`, slug: slugify(title, `project-${i + 1}`), title, category: "", summary: "", year: "", client: "", role: "",
    cover: null, gallery: [], tags: [], results: [], challenge: "", approach: "", outcome: "", highlights: [], links: [], featured: true,
  }))
  const design = templateDesign(template)
  design.palette = palette
  const accent = s("accent")
  if (/^#[0-9a-fA-F]{6}$/.test(accent)) design.accent = accent
  return normalizePortfolio({ version: 3, id: s("id"), slug: slugify(s("name")), createdAt: "", updatedAt: "", content, design })
}
