import type { DesignStyle, FontId, Profession, ProjectLayout, SectionId, TemplateId } from "./types"

// Template registry: everything about a template except its React components
// (those live in components/portfolio/templates/<id>). Safe on server and client.

export type TemplateMeta = {
  id: TemplateId
  name: string
  /** Broad category it was designed around (not a restriction). */
  category: string
  tagline: string
  description: string
  professions: Profession[]
  styles: DesignStyle[]
  /** Who the demo content shows. Purely illustrative. */
  sampleRole: string
  fonts: { heading: FontId; body: FontId }
  defaultPalette: string
  /** Curated home-page order; sections not listed start hidden. */
  sections: SectionId[]
  projectLayouts: ProjectLayout[]
  /** What the template does especially well, shown in the gallery. */
  features: string[]
  /** Sections of the About / Services / Contact pages (defaults in DEFAULT_SUBPAGES). */
  pages?: Partial<Record<"about" | "services" | "contact", SectionId[]>>
  /** Curated palette + type combinations. */
  presets: Preset[]
  /** Label for the template's background detail toggle. */
  backgroundDetail: string
  preview: string
}

export type Preset = { id: string; name: string; palette: string; heading: FontId; body: FontId }

export const DEFAULT_SUBPAGES: Record<"about" | "services" | "contact", SectionId[]> = {
  about: ["about", "stats", "skills", "experience", "process", "testimonials"],
  services: ["services", "process", "faq"],
  contact: ["contact", "faq"],
}

const preset = (id: string, name: string, palette: string, heading: FontId, body: FontId): Preset => ({ id, name, palette, heading, body })

export const professionLabels: Record<Profession, string> = {
  development: "Development",
  design: "Design",
  marketing: "Marketing",
  writing: "Writing",
  video: "Video & audio",
  photography: "Photography",
  business: "Business",
  "3d": "3D & architecture",
  ai: "AI & automation",
}

export const styleLabels: Record<DesignStyle, string> = {
  minimal: "Minimal",
  editorial: "Editorial",
  creative: "Creative",
  dark: "Dark",
  professional: "Professional",
  cinematic: "Cinematic",
  modern: "Modern",
  immersive: "Immersive",
}

export const layoutLabels: Record<ProjectLayout, string> = {
  grid: "Grid",
  list: "Index list",
  masonry: "Masonry",
  showcase: "Large showcase",
}

const preview = (id: TemplateId) => `/portfolio-templates/${id}.webp`

export const templates: TemplateMeta[] = [
  {
    id: "devcraft",
    name: "DevCraft",
    category: "Technology & software",
    tagline: "A structured, technical-editorial site for people who build software.",
    description:
      "Spec-sheet hero, numbered index navigation and case studies that read like good documentation. Works for any stack, from WordPress to cloud infrastructure.",
    professions: ["development", "ai", "business"],
    styles: ["minimal", "modern", "professional", "dark"],
    sampleRole: "Product engineer",
    fonts: { heading: "space-grotesk", body: "inter" },
    defaultPalette: "paper",
    sections: ["projects", "about", "skills", "services", "experience", "testimonials", "contact"],
    projectLayouts: ["list", "grid", "showcase"],
    features: ["Spec-sheet hero", "Index-style project list", "Tool groups", "Detailed case studies"],
    backgroundDetail: "Blueprint grid",
    presets: [preset("minimal-light", "Minimal Light", "paper", "space-grotesk", "inter"), preset("editorial-dark", "Editorial Dark", "graphite", "instrument-sans", "inter"), preset("slate-blue", "Slate & Blue", "paper", "geist", "geist"), preset("neutral-tech", "Neutral Tech", "sage", "space-grotesk", "dm-sans")],
    preview: preview("devcraft"),
  },
  {
    id: "studiocanvas",
    name: "StudioCanvas",
    category: "Design & creative",
    tagline: "Bold editorial type and asymmetric galleries that let the work lead.",
    description:
      "Oversized headline, offset image grid, a running services ticker and a full-screen menu. Handles posters, UI shots, packaging and illustration in any aspect ratio.",
    professions: ["design", "photography", "marketing"],
    styles: ["creative", "editorial", "modern"],
    sampleRole: "Brand & packaging designer",
    fonts: { heading: "bricolage", body: "dm-sans" },
    defaultPalette: "cream",
    sections: ["projects", "about", "services", "testimonials", "process", "contact"],
    projectLayouts: ["masonry", "grid", "showcase"],
    features: ["Asymmetric gallery", "Full-screen menu", "Services ticker", "Image lightbox"],
    backgroundDetail: "Paper grain",
    presets: [preset("creative-cream", "Creative Cream", "cream", "bricolage", "dm-sans"), preset("monochrome", "Monochrome", "ink", "bricolage", "dm-sans"), preset("bold-editorial", "Bold Editorial", "cream", "playfair", "dm-sans"), preset("warm-studio", "Warm Studio", "blush", "fraunces", "dm-sans")],
    pages: { about: ["about", "stats", "skills", "experience", "testimonials"] },
    preview: preview("studiocanvas"),
  },
  {
    id: "growthlab",
    name: "GrowthLab",
    category: "Marketing, SEO & growth",
    tagline: "A conversion-focused site that leads with results you can back up.",
    description:
      "Results strip, outcome-first case studies, service packages with prices and a clear call to action on every page. Metrics are fully editable, from traffic to revenue to leads.",
    professions: ["marketing", "business", "writing"],
    styles: ["professional", "modern"],
    sampleRole: "SEO & growth consultant",
    fonts: { heading: "sora", body: "inter" },
    defaultPalette: "trust",
    sections: ["stats", "services", "projects", "process", "testimonials", "about", "faq", "contact"],
    projectLayouts: ["grid", "list", "showcase"],
    features: ["Editable results strip", "Outcome-first case studies", "Service packages", "FAQ"],
    backgroundDetail: "Soft section bands",
    presets: [preset("trust", "Clear Trust", "trust", "sora", "inter"), preset("evergreen", "Evergreen", "forest", "jakarta", "inter"), preset("night-shift", "Night Shift", "midnight", "sora", "inter"), preset("friendly", "Friendly", "trust", "outfit", "dm-sans")],
    pages: { services: ["services", "stats", "process", "testimonials", "faq", "contact"] },
    preview: preview("growthlab"),
  },
  {
    id: "motionframe",
    name: "MotionFrame",
    category: "Video, audio & motion",
    tagline: "A cinematic, media-first site with a showreel up front.",
    description:
      "Full-bleed showreel hero, wide project frames, inline video and audio players and timecode details. Works just as well with stills, so podcast editors and voice artists fit too.",
    professions: ["video", "photography", "3d"],
    styles: ["cinematic", "dark", "immersive"],
    sampleRole: "Video editor & motion designer",
    fonts: { heading: "outfit", body: "inter" },
    defaultPalette: "tungsten",
    sections: ["projects", "services", "about", "testimonials", "skills", "contact"],
    projectLayouts: ["showcase", "grid", "list"],
    features: ["Showreel hero", "Video & audio players", "YouTube/Vimeo embeds", "Film-strip project rail"],
    backgroundDetail: "Film grain",
    presets: [preset("tungsten", "Tungsten", "tungsten", "outfit", "inter"), preset("noir", "Noir", "noir", "space-grotesk", "inter"), preset("daylight", "Daylight", "daylight", "outfit", "inter"), preset("festival", "Festival", "noir", "bricolage", "dm-sans")],
    preview: preview("motionframe"),
  },
  {
    id: "wordfolio",
    name: "Wordfolio",
    category: "Writing, translation & content",
    tagline: "A magazine-style site built for reading.",
    description:
      "Masthead navigation, a contents-style index of articles, pull quotes and comfortable reading widths. Supports article links, downloadable samples and published bylines.",
    professions: ["writing", "marketing", "business"],
    styles: ["editorial", "minimal"],
    sampleRole: "Copywriter & editor",
    fonts: { heading: "playfair", body: "baskerville" },
    defaultPalette: "paper",
    sections: ["projects", "about", "services", "testimonials", "experience", "faq", "contact"],
    projectLayouts: ["list", "grid"],
    features: ["Masthead header", "Contents-style index", "Pull quotes", "Downloadable samples"],
    backgroundDetail: "Column rules",
    presets: [preset("paper", "Classic Paper", "paper", "playfair", "baskerville"), preset("ivory", "Ivory & Navy", "ivory", "fraunces", "baskerville"), preset("night", "Night Edition", "night", "playfair", "baskerville"), preset("modern-press", "Modern Press", "paper", "instrument-sans", "baskerville")],
    pages: { about: ["about", "skills", "experience", "testimonials"] },
    preview: preview("wordfolio"),
  },
  {
    id: "lensfolio",
    name: "Lensfolio",
    category: "Photography & visual production",
    tagline: "Quiet, image-first galleries with almost no chrome.",
    description:
      "Side-rail navigation, full-height hero image, masonry and showcase galleries that respect every aspect ratio, plus a keyboard-friendly lightbox.",
    professions: ["photography", "video", "design", "3d"],
    styles: ["minimal", "immersive", "editorial"],
    sampleRole: "Photographer",
    fonts: { heading: "cormorant", body: "instrument-sans" },
    defaultPalette: "gallery",
    sections: ["projects", "about", "services", "testimonials", "contact"],
    projectLayouts: ["masonry", "showcase", "grid"],
    features: ["Side-rail navigation", "Aspect-ratio aware galleries", "Lightbox", "Minimal text"],
    backgroundDetail: "Frame margins",
    presets: [preset("gallery", "Gallery White", "gallery", "cormorant", "instrument-sans"), preset("darkroom", "Darkroom", "darkroom", "cormorant", "instrument-sans"), preset("sand", "Warm Sand", "sand", "cormorant", "dm-sans"), preset("modern-frame", "Modern Frame", "gallery", "instrument-sans", "instrument-sans")],
    pages: { about: ["about", "skills", "experience", "testimonials"], services: ["services", "process", "faq", "contact"] },
    preview: preview("lensfolio"),
  },
  {
    id: "dimension",
    name: "Dimension",
    category: "3D, architecture & visualisation",
    tagline: "Spacious, architectural compositions for rendered work.",
    description:
      "Large renders with plan-style captions, project sheets with specs, and optional interactive 3D (Sketchfab) embeds. Still and video work looks just as good without 3D.",
    professions: ["3d", "design", "photography"],
    styles: ["immersive", "modern", "minimal"],
    sampleRole: "3D & architectural visualiser",
    fonts: { heading: "manrope", body: "dm-sans" },
    defaultPalette: "concrete",
    sections: ["projects", "about", "services", "process", "skills", "testimonials", "contact"],
    projectLayouts: ["showcase", "grid", "masonry"],
    features: ["Plan-style captions", "Project spec sheets", "Optional 3D viewer embeds", "Depth on hover"],
    backgroundDetail: "Measurement marks",
    presets: [preset("concrete", "Concrete", "concrete", "manrope", "dm-sans"), preset("obsidian", "Obsidian", "obsidian", "manrope", "dm-sans"), preset("linen", "Linen", "linen", "fraunces", "dm-sans"), preset("drafting", "Drafting Table", "concrete", "space-grotesk", "inter")],
    preview: preview("dimension"),
  },
  {
    id: "proassist",
    name: "ProAssist",
    category: "Business & professional services",
    tagline: "A warm, trustworthy site for service-based professionals.",
    description:
      "Friendly introduction, clear service cards, a step-by-step process, credentials and a booking-ready contact section. No stock-photo corporate look.",
    professions: ["business", "writing", "marketing"],
    styles: ["professional", "minimal"],
    sampleRole: "Virtual assistant & operations support",
    fonts: { heading: "fraunces", body: "dm-sans" },
    defaultPalette: "warm",
    sections: ["about", "services", "process", "stats", "testimonials", "experience", "faq", "contact"],
    projectLayouts: ["grid", "list"],
    features: ["Arched portrait hero", "Service cards", "Process steps", "Booking link"],
    backgroundDetail: "Soft shapes",
    presets: [preset("warm", "Warm Welcome", "warm", "fraunces", "dm-sans"), preset("sage", "Calm Sage", "sage", "fraunces", "dm-sans"), preset("navy", "Corporate Navy", "navy", "jakarta", "inter"), preset("modern", "Modern Clean", "warm", "outfit", "dm-sans")],
    pages: { about: ["about", "stats", "experience", "skills", "testimonials"], services: ["services", "process", "faq", "contact"] },
    preview: preview("proassist"),
  },
  {
    id: "automatex",
    name: "AutomateX",
    category: "AI, automation & emerging tech",
    tagline: "Structured diagrams and technical case studies for systems builders.",
    description:
      "A workflow diagram drawn from your own steps, integration grid, and case studies laid out as trigger → steps → outcome. Every visual comes from your content, so nothing is AI-specific unless you want it to be.",
    professions: ["ai", "development", "business"],
    styles: ["modern", "dark", "professional"],
    sampleRole: "Automation & AI workflow specialist",
    fonts: { heading: "geist", body: "geist" },
    defaultPalette: "signal",
    sections: ["stats", "projects", "skills", "services", "process", "testimonials", "faq", "contact"],
    projectLayouts: ["list", "grid"],
    features: ["Content-driven workflow diagram", "Integration grid", "Flow-style case studies", "Dark & light palettes"],
    backgroundDetail: "Dot grid",
    presets: [preset("signal", "Signal", "signal", "geist", "geist"), preset("lab", "Lab Light", "lab", "geist", "geist"), preset("carbon", "Carbon", "carbon", "space-grotesk", "inter"), preset("systems", "Systems", "lab", "sora", "inter")],
    preview: preview("automatex"),
  },
]

export function getTemplate(id: string): TemplateMeta {
  return templates.find((t) => t.id === id) ?? templates[0]
}
