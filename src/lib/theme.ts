/**
 * Gigwise Design System
 * =====================
 * Centralized theme configuration for the entire project.
 * CSS variables are defined in globals.css; this file provides
 * TypeScript constants for use in components and documentation.
 *
 * Usage:
 *   import { colors, animations, typography } from '@/lib/theme'
 *
 * Design sources:
 *   - Landing page: "Gigwise Landing Page.html" (sage, lime, forest)
 *   - Workspace: "Gigwise Dashboard Redesign.html" (pine, sage, lime)
 *   - Combined ref: Lovable project (2026-10-25)
 */

// =============================================================================
// COLOR PALETTE
// =============================================================================

/**
 * Brand colors (emerald scale)
 * Used for: primary actions, links, selected states, progress indicators
 * Never use for: large surfaces
 */
export const brand = {
  50: "oklch(0.975 0.012 162)",
  100: "oklch(0.95 0.02 160)",
  200: "oklch(0.905 0.042 162)",
  300: "oklch(0.84 0.07 163)",
  400: "oklch(0.74 0.095 164)",
  500: "oklch(0.63 0.105 165)",
  600: "oklch(0.53 0.1 165)", // Primary button fill
  700: "oklch(0.45 0.088 166)",
  800: "oklch(0.37 0.075 168)", // Hover state
  900: "oklch(0.3 0.055 168)",
  950: "oklch(0.21 0.02 168)",
} as const

/**
 * Ink colors (neutral greys with cool blue-slate cast)
 * Used for: text, borders, subtle backgrounds
 */
export const ink = {
  25: "oklch(0.975 0.004 165)", // Lightest surface
  50: "oklch(0.965 0.005 165)",
  100: "oklch(0.95 0.006 165)",
  200: "oklch(0.935 0.007 165)", // Default border
  300: "oklch(0.88 0.01 165)", // Strong border
  400: "oklch(0.63 0.015 220)", // Faint text (labels)
  500: "oklch(0.52 0.02 220)", // Soft text (body/muted)
  600: "oklch(0.45 0.02 220)",
  700: "oklch(0.37 0.025 230)",
  800: "oklch(0.3 0.028 235)",
  900: "oklch(0.25 0.03 240)", // Primary text (#172B35)
} as const

/**
 * Surface colors
 */
export const surfaces = {
  paper: "oklch(1 0 0)", // White cards
  canvas: "oklch(0.984 0.003 165)", // Page background
  dark: "oklch(0.21 0.02 168)", // Auth brand panel
  darkSoft: "oklch(0.26 0.02 168)",
} as const

/**
 * Landing page colors (not for workspace)
 */
export const landing = {
  sage: "oklch(0.973 0.007 124)", // Page background
  lime: "oklch(0.915 0.15 121)", // Accent/highlight
  limeSoft: "oklch(0.962 0.038 115)",
  limeInk: "oklch(0.327 0.065 124)",
  mintGlow: "oklch(0.798 0.095 165)", // Decorative glow
  forest: "oklch(0.26 0.039 170)", // Dark panels
  forestInk: "oklch(0.222 0.025 173)",
  forestSoft: "oklch(0.322 0.041 170)",
  forestMuted: "oklch(0.78 0.025 167)",
  forestFg: "oklch(0.864 0.016 167)",
} as const

/**
 * Workspace shell colors
 */
export const workspace = {
  pine: "oklch(0.318 0.054 170)", // Active nav item bg
  pineSoft: "oklch(0.379 0.064 169)",
  evergreen: "oklch(0.38 0.061 174)", // Primary button (#164d40)
} as const

// =============================================================================
// SEMANTIC ALIASES (use these in components)
// =============================================================================

export const semantic = {
  // Text
  textPrimary: "text-ink-900",
  textSecondary: "text-ink-soft", // ink-500
  textMuted: "text-ink-faint", // ink-400

  // Borders
  border: "border-ink-200",
  borderStrong: "border-ink-300",

  // Backgrounds
  bgPage: "bg-canvas",
  bgCard: "bg-card", // white
  bgSurface: "bg-ink-25",

  // Interactive
  primary: "bg-evergreen hover:bg-pine",
  primaryText: "text-primary", // evergreen
  link: "text-primary hover:text-pine",
} as const

// =============================================================================
// TYPOGRAPHY
// =============================================================================

export const typography = {
  fonts: {
    sans: "var(--font-inter)", // UI text
    display: "var(--font-jakarta)", // Headings, stats
    landing: "var(--font-inter-tight)", // Landing page
    serif: "var(--font-instrument)", // Italic accents
  },

  // Font classes
  classes: {
    display: "font-display", // Plus Jakarta Sans
    landing: "font-landing", // Inter Tight
    serif: "font-serif", // Instrument Serif (italic accents)
  },

  // Recommended scale (Tailwind defaults + compact sizes)
  scale: {
    xs: "text-xs", // 12px
    sm: "text-sm", // 14px
    compact: "text-[13px]", // Compact UI
    tiny: "text-[11px]", // Labels, badges
    base: "text-base", // 16px
    lg: "text-lg", // 18px
    xl: "text-xl", // 20px
    "2xl": "text-2xl", // 24px
    "3xl": "text-3xl", // 30px
  },
} as const

// =============================================================================
// ANIMATIONS
// =============================================================================

export const animations = {
  // Floating/bobbing motion
  float: "animate-float", // 6s ease-in-out
  floatSlow: "animate-float-slow", // 7s, -2s delay

  // Infinite scroll
  marquee: "animate-marquee", // 40s linear

  // Orbital motion (for decorative dots)
  orbit: "animate-[orbit_20s_linear_infinite]",
  orbitReverse: "animate-[orbit-reverse_18s_linear_infinite]",
  orbitFast: "animate-[orbit_12s_linear_infinite]",

  // Pulsing/twinkling
  pulseGlow: "animate-[pulse-glow_3s_ease-in-out_infinite]",
  twinkle: "animate-[twinkle_4s_ease-in-out_infinite]",
  twinkleSlow: "animate-[twinkle_5s_ease-in-out_-2s_infinite]",

  // CSS variable for orbit radius
  orbitRadius: (px: number) => ({ "--orbit-radius": `${px}px` }) as React.CSSProperties,
} as const

// =============================================================================
// SHADOWS
// =============================================================================

export const shadows = {
  card: "shadow-card", // Hairline shadow for cards
  raised: "shadow-raised", // Elevated panels, featured items
} as const

// =============================================================================
// SPACING & LAYOUT
// =============================================================================

export const layout = {
  // Page wrapper max-widths
  maxWidth: {
    content: "max-w-[1200px]",
    narrow: "max-w-3xl",
    wide: "max-w-7xl",
  },

  // Section padding
  sectionPad: "py-[72px] md:py-[130px]",

  // Card border radius
  radius: {
    sm: "rounded-lg", // 8px
    md: "rounded-xl", // 12px
    lg: "rounded-2xl", // 16px
    full: "rounded-full",
    button: "rounded-[10px]",
  },

  // Sidebar
  sidebar: {
    width: "248px",
    collapsedWidth: "72px",
  },

  // Topbar
  topbar: {
    height: "72px",
  },
} as const

// =============================================================================
// COMPONENT PATTERNS
// =============================================================================

export const patterns = {
  // Cards
  card: "rounded-xl border border-ink-200 bg-card",
  cardHover: "hover:border-primary/40",
  cardRaised: "rounded-2xl bg-card shadow-raised",

  // Buttons
  buttonBase: "h-10 rounded-[10px] font-medium",
  buttonPrimary: "bg-evergreen text-white hover:bg-pine",
  buttonGhost: "bg-transparent border border-ink-200 hover:bg-ink-50",

  // Badges
  badge: "rounded-full px-2 py-0.5 text-[11px]",

  // Section labels
  sectionLabel: "text-xs font-semibold uppercase tracking-wider text-ink-faint",
  eyebrow: "text-xs uppercase tracking-[0.14em] text-primary",

  // Page header
  pageTitle: "font-display text-[28px] font-bold",
  pageDescription: "text-ink-soft",
} as const

// =============================================================================
// DOT PATTERNS (decorative backgrounds)
// =============================================================================

export const dotPatterns = {
  // Landing page (brand-colored dots)
  dots: "bg-dots",
  // Dark sections (white dots)
  dotsLight: "bg-dots-light",
} as const

// =============================================================================
// EXPORTS (for convenience)
// =============================================================================

export const theme = {
  colors: { brand, ink, surfaces, landing, workspace, semantic },
  typography,
  animations,
  shadows,
  layout,
  patterns,
  dotPatterns,
} as const

export default theme
