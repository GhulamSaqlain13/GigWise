// Portfolio data model. Content and design are separate so the same content
// renders in any of the nine templates without losing anything.

export const TEMPLATE_IDS = [
  "devcraft",
  "studiocanvas",
  "growthlab",
  "motionframe",
  "wordfolio",
  "lensfolio",
  "dimension",
  "proassist",
  "automatex",
] as const
export type TemplateId = (typeof TEMPLATE_IDS)[number]

/** Reorderable, hideable sections. The hero is always first and always shown. */
export const SECTION_IDS = [
  "about",
  "stats",
  "skills",
  "services",
  "projects",
  "experience",
  "process",
  "testimonials",
  "faq",
  "contact",
] as const
export type SectionId = (typeof SECTION_IDS)[number]

export const PAGE_IDS = ["home", "work", "about", "services", "contact"] as const
export type PageId = (typeof PAGE_IDS)[number]
export type SiteRoute = { page: PageId } | { page: "project"; slug: string }

export type MediaKind = "image" | "video" | "audio" | "embed" | "document"
export const RATIOS = ["auto", "1/1", "4/5", "3/4", "2/3", "4/3", "3/2", "16/9", "21/9"] as const
export type Ratio = (typeof RATIOS)[number]

export type Media = {
  kind: MediaKind
  /** /public path, https URL or (images only, local drafts) a data URL. */
  src: string
  alt: string
  /** Poster image for video. */
  poster?: string
  ratio?: Ratio
  caption?: string
}

export type LinkItem = { id: string; label: string; url: string }

/** Anything shown as a number claim. `sample` = illustrative, rendered with a label. */
export type Stat = { id: string; value: string; label: string; sample?: boolean }

export type Availability = "available" | "limited" | "booked"

export type Profile = {
  name: string
  headline: string
  /** One or two sentences for the hero. */
  intro: string
  /** Longer story for the About page. Blank lines separate paragraphs. */
  bio: string
  location: string
  email: string
  phone: string
  /** Scheduling link (Calendly, Cal.com…), optional. */
  bookingUrl: string
  availability: Availability
  availabilityNote: string
  photo: Media | null
  /** Optional hero visual: showreel, render, product shot, photograph. */
  heroMedia: Media | null
  socials: LinkItem[]
  primaryCta: string
  secondaryCta: string
  /** Short credibility lines ("Level 2 seller", "7 years in B2B SaaS"). */
  trust: string[]
}

export type SkillGroup = { id: string; name: string; items: string[] }

export type Service = {
  id: string
  title: string
  summary: string
  deliverables: string[]
  price: string
  turnaround: string
  sample?: boolean
}

export type Project = {
  id: string
  slug: string
  title: string
  category: string
  summary: string
  year: string
  client: string
  role: string
  cover: Media | null
  gallery: Media[]
  tags: string[]
  results: Stat[]
  challenge: string
  approach: string
  outcome: string
  /** Key steps, features or deliverables. AutomateX draws these as a workflow. */
  highlights: string[]
  links: LinkItem[]
  featured: boolean
  sample?: boolean
}

export type Experience = {
  id: string
  kind: "work" | "education" | "certification"
  title: string
  org: string
  period: string
  summary: string
  sample?: boolean
}

export type Step = { id: string; title: string; description: string }
export type Testimonial = { id: string; quote: string; author: string; role: string; sample?: boolean }
export type Faq = { id: string; question: string; answer: string }
export type SectionHeading = { eyebrow?: string; title?: string; intro?: string }

export type PortfolioContent = {
  profile: Profile
  stats: Stat[]
  skills: SkillGroup[]
  services: Service[]
  projects: Project[]
  experience: Experience[]
  process: Step[]
  testimonials: Testimonial[]
  faqs: Faq[]
  /** User overrides for section eyebrows/titles; templates have their own defaults. */
  headings: Partial<Record<SectionId, SectionHeading>>
  seo: { title: string; description: string }
  /** Uploaded images and saved files, reusable anywhere (Media and Assets tabs). */
  library: Media[]
}

export const FONT_IDS = [
  "inter",
  "manrope",
  "jakarta",
  "space-grotesk",
  "dm-sans",
  "sora",
  "outfit",
  "instrument-sans",
  "bricolage",
  "geist",
  "playfair",
  "cormorant",
  "baskerville",
  "fraunces",
] as const
export type FontId = (typeof FONT_IDS)[number]

export type TextScale = "compact" | "default" | "large"
export type Corners = "sharp" | "soft" | "round"
export type ProjectLayout = "grid" | "list" | "masonry" | "showcase"

/** Pages whose sections the user arranges. Work and case-study pages are template-made. */
export const EDITABLE_PAGES = ["home", "about", "services", "contact"] as const
export type EditablePage = (typeof EDITABLE_PAGES)[number]

export type BlockBackground = "default" | "surface" | "soft" | "accent" | "inverse"
export type BlockSpace = "none" | "sm" | "md" | "lg"
export type BlockStyle = { background: BlockBackground; spaceAbove: BlockSpace; spaceBelow: BlockSpace }

/**
 * One section placed on a page. `type` is a built-in section ("hero", "faq"…,
 * rendered by the template itself and fed by shared content) or a library block
 * ("pricing", "gallery"…, whose own content lives in `data`).
 */
export type SectionInstance = {
  id: string
  type: string
  variant: string
  visible: boolean
  /** Name shown in the editor only. Empty = the section type's name. */
  label: string
  data: Record<string, unknown>
  style: BlockStyle
}

export type NavSetting = { label: string; visible: boolean }

export type Design = {
  template: TemplateId
  /** Palette preset id from the template. */
  palette: string
  /** Accent override (hex). Empty = palette accent. */
  accent: string
  /** Optional background / text overrides (hex). Empty = palette. */
  background: string
  textColor: string
  headingFont: FontId
  bodyFont: FontId
  textScale: TextScale
  corners: Corners
  /** Default project layout; a projects section can override it with its variant. */
  projectLayout: ProjectLayout
  imageTreatment: "natural" | "muted" | "mono"
  /** Template's background detail (grid lines, grain, rules…). */
  backgroundDetail: boolean
  animations: boolean
  pages: Record<EditablePage, SectionInstance[]>
  nav: Record<Exclude<PageId, "home">, NavSetting>
}

export type Portfolio = {
  version: 3
  id: string
  /** Planned public address (gigwise.app/p/<slug>). Hosting isn't live yet. */
  slug: string
  createdAt: string
  updatedAt: string
  content: PortfolioContent
  design: Design
}

export type Profession =
  | "development"
  | "design"
  | "marketing"
  | "writing"
  | "video"
  | "photography"
  | "business"
  | "3d"
  | "ai"

export type DesignStyle =
  | "minimal"
  | "editorial"
  | "creative"
  | "dark"
  | "professional"
  | "cinematic"
  | "modern"
  | "immersive"
