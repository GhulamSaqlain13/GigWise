import type { Corners, FontId, TemplateId, TextScale } from "./types"

// Portfolio site colours and type. This is the one place hex values are allowed
// (CLAUDE.md §6): they belong to the user's website, not to the Gigwise UI.

export type Palette = {
  id: string
  name: string
  dark: boolean
  bg: string
  surface: string
  text: string
  muted: string
  accent: string
  border: string
}

const p = (id: string, name: string, dark: boolean, bg: string, surface: string, text: string, muted: string, accent: string, border: string): Palette => ({
  id, name, dark, bg, surface, text, muted, accent, border,
})

export const palettes: Record<TemplateId, Palette[]> = {
  devcraft: [
    p("paper", "Paper", false, "#f5f5f1", "#ffffff", "#111418", "#5b6470", "#2b59c3", "#e1e2dc"),
    p("graphite", "Graphite", true, "#0f1215", "#171b20", "#e9ecef", "#8c96a1", "#8ab4f8", "#262c33"),
    p("sage", "Sage", false, "#eef1ec", "#f8faf6", "#16201b", "#5b6b62", "#2f7a5b", "#d7ded6"),
  ],
  studiocanvas: [
    p("cream", "Cream", false, "#f2ede4", "#fbf8f2", "#171512", "#6b655c", "#e5432a", "#d9d1c4"),
    p("ink", "Ink", true, "#121110", "#1c1a18", "#f1ece4", "#a39b8f", "#f3c64b", "#2e2b27"),
    p("blush", "Blush", false, "#f6e3de", "#fcf1ee", "#2a1714", "#7a5751", "#2b3be5", "#e8c9c1"),
  ],
  growthlab: [
    p("trust", "Trust", false, "#ffffff", "#f4f6fa", "#0c1830", "#55627a", "#1d4ed8", "#e3e7ef"),
    p("forest", "Forest", false, "#fbfbf8", "#f0f3ee", "#13241b", "#56665d", "#1f7a4d", "#dfe5dd"),
    p("midnight", "Midnight", true, "#0b1220", "#121b2e", "#eef2f8", "#93a0b8", "#ffb547", "#1f2a40"),
  ],
  motionframe: [
    p("tungsten", "Tungsten", true, "#0b0b0c", "#151517", "#f3f0ea", "#9a958c", "#e9b44c", "#26262a"),
    p("noir", "Noir", true, "#000000", "#111111", "#ffffff", "#8e8e8e", "#ff4d3d", "#222222"),
    p("daylight", "Daylight", false, "#edeae4", "#f7f5f1", "#141312", "#6a665f", "#c2410c", "#d6d1c7"),
  ],
  wordfolio: [
    p("paper", "Paper", false, "#f7f3ec", "#fffdf8", "#1f1b17", "#6e655b", "#8a2e2a", "#e2dacd"),
    p("ivory", "Ivory & navy", false, "#f5f4ef", "#ffffff", "#14213d", "#5d6680", "#1d4e89", "#dedcd3"),
    p("night", "Night edition", true, "#16130f", "#1f1b16", "#ede6da", "#a59a8a", "#d9a35b", "#332c24"),
  ],
  lensfolio: [
    p("gallery", "Gallery", false, "#fafaf8", "#ffffff", "#111111", "#6f6f6b", "#111111", "#e6e6e2"),
    p("darkroom", "Darkroom", true, "#0e0e0e", "#161616", "#f2f2f2", "#8a8a8a", "#f2f2f2", "#242424"),
    p("sand", "Sand", false, "#efe9e1", "#f7f3ee", "#2b2622", "#7b726a", "#8c5a3c", "#ddd3c7"),
  ],
  dimension: [
    p("concrete", "Concrete", false, "#e9e8e4", "#f3f2ef", "#1a1a19", "#6c6b67", "#c4622d", "#d3d1cb"),
    p("obsidian", "Obsidian", true, "#101110", "#191a19", "#ecebe7", "#8f8e89", "#c9b48a", "#2a2b29"),
    p("linen", "Linen", false, "#f4f0ea", "#fbf9f5", "#22201c", "#77716a", "#3e5c50", "#e2dcd2"),
  ],
  proassist: [
    p("warm", "Warm", false, "#fbf7f1", "#ffffff", "#2a2420", "#6f655d", "#b4532a", "#eadfd3"),
    p("sage", "Sage", false, "#f3f5f0", "#ffffff", "#1e2a24", "#5e6b64", "#3f6b57", "#dce3da"),
    p("navy", "Navy", false, "#f4f6f9", "#ffffff", "#15223b", "#5a6782", "#24477f", "#dde3ec"),
  ],
  automatex: [
    p("signal", "Signal", true, "#0c0f0e", "#141917", "#e8edea", "#8b9890", "#ff7a45", "#232a27"),
    p("lab", "Lab", false, "#f3f4f1", "#ffffff", "#101413", "#5e6763", "#2f6bff", "#dde1dc"),
    p("carbon", "Carbon", true, "#111113", "#19191c", "#ededf0", "#8f8f99", "#7cc4a0", "#28282d"),
  ],
}

/** Accent swatches offered next to the colour picker. */
export const accentSwatches = ["#2b59c3", "#e5432a", "#1f7a4d", "#b4532a", "#8a2e2a", "#e9b44c", "#2f6bff", "#111111"]

export type FontOption = { id: FontId; label: string; stack: string; kind: "sans" | "serif" }

export const fonts: FontOption[] = [
  { id: "inter", label: "Inter", stack: "var(--font-inter)", kind: "sans" },
  { id: "manrope", label: "Manrope", stack: "var(--font-manrope)", kind: "sans" },
  { id: "jakarta", label: "Plus Jakarta Sans", stack: "var(--font-jakarta)", kind: "sans" },
  { id: "space-grotesk", label: "Space Grotesk", stack: "var(--font-pf-space)", kind: "sans" },
  { id: "dm-sans", label: "DM Sans", stack: "var(--font-pf-dm)", kind: "sans" },
  { id: "sora", label: "Sora", stack: "var(--font-pf-sora)", kind: "sans" },
  { id: "outfit", label: "Outfit", stack: "var(--font-pf-outfit)", kind: "sans" },
  { id: "instrument-sans", label: "Instrument Sans", stack: "var(--font-pf-instrument)", kind: "sans" },
  { id: "bricolage", label: "Bricolage Grotesque", stack: "var(--font-pf-bricolage)", kind: "sans" },
  { id: "geist", label: "Geist", stack: "var(--font-pf-geist)", kind: "sans" },
  { id: "playfair", label: "Playfair Display", stack: "var(--font-pf-playfair)", kind: "serif" },
  { id: "cormorant", label: "Cormorant Garamond", stack: "var(--font-pf-cormorant)", kind: "serif" },
  { id: "baskerville", label: "Libre Baskerville", stack: "var(--font-pf-baskerville)", kind: "serif" },
  { id: "fraunces", label: "Fraunces", stack: "var(--font-pf-fraunces)", kind: "serif" },
]

export function fontStack(id: FontId) {
  const f = fonts.find((x) => x.id === id) ?? fonts[0]
  return `${f.stack}, ${f.kind === "serif" ? "Georgia, serif" : "ui-sans-serif, system-ui, sans-serif"}`
}

export const textScales: Record<TextScale, number> = { compact: 0.94, default: 1, large: 1.07 }
export const cornerRadii: Record<Corners, { card: string; button: string }> = {
  sharp: { card: "0px", button: "0px" },
  soft: { card: "10px", button: "8px" },
  round: { card: "22px", button: "999px" },
}

export function getPalette(template: TemplateId, id: string): Palette {
  const list = palettes[template]
  return list.find((x) => x.id === id) ?? list[0]
}

function luminance(hex: string) {
  const n = Number.parseInt(hex.slice(1), 16)
  const lin = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255)
}

/** WCAG contrast ratio between two hex colours. */
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

/** Black or white text on a background colour, whichever has more contrast. */
export function readableOn(hex: string) {
  return luminance(hex) > 0.179 ? "#111111" : "#ffffff"
}

/** Accent actually used: the user's choice unless it would vanish into the background. */
export function effectiveAccent(palette: Palette, custom: string) {
  return custom && contrast(custom, palette.bg) >= 1.6 ? custom : palette.accent
}
