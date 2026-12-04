import type { FC, ReactNode } from "react"
import type { PageId, Project, SectionId } from "@/lib/portfolio/types"

export type TemplateKit = {
  Section: FC<{ id: string; children: ReactNode; className?: string }>
  Head: FC<{ id: string; eyebrow: string; title: string; intro?: string }>
  /** Button class names. */
  primary: string
  secondary: string
  /** Card / panel class name. */
  card: string
}

export type SectionVariant = "home" | "page"
export type SectionProps = { variant: SectionVariant }

/**
 * What every template provides. Content comes from useContent()/useSite();
 * templates own only presentation. Adding a template = a folder exporting one
 * of these + an entry in lib/portfolio/templates.ts (see docs/portfolio-templates.md).
 */
export type TemplateDefinition = {
  /** Navigation, footer and any page chrome. */
  Shell: FC<{ children: ReactNode }>
  Hero: FC
  sections: Record<SectionId, FC<SectionProps>>
  /** Title band for sub-pages (work, about, services, contact). */
  PageHeader: FC<{ page: Exclude<PageId, "home"> }>
  /** The /work page. */
  WorkIndex: FC
  /** /work/<slug> case study. */
  ProjectDetail: FC<{ project: Project }>
  /** The template's building blocks, borrowed by library sections so they match the theme. */
  kit: TemplateKit
}
