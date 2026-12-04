"use client"

import { getBlock, isBuiltIn } from "@/lib/portfolio/blocks"
import type { EditablePage, PageId, Portfolio, PortfolioContent, Project, SectionHeading, SectionId } from "@/lib/portfolio/types"
import { useSite } from "./context"

/** Does a section have anything to show? Empty sections never render. */
export function hasContent(id: SectionId, c: PortfolioContent) {
  switch (id) {
    case "about": return Boolean(c.profile.bio || c.profile.intro)
    case "stats": return c.stats.length > 0
    case "skills": return c.skills.some((g) => g.items.length > 0)
    case "services": return c.services.length > 0
    case "projects": return c.projects.length > 0
    case "experience": return c.experience.length > 0
    case "process": return c.process.length > 0
    case "testimonials": return c.testimonials.length > 0
    case "faq": return c.faqs.length > 0
    case "contact": return true
  }
}

export function useContent() {
  return useSite().portfolio.content
}

/** Section instances that will actually render on a page (visible, known, with content). */
export function renderable(page: EditablePage, portfolio: Portfolio) {
  return portfolio.design.pages[page].filter((s) => {
    if (!s.visible || !getBlock(s.type)) return false
    return !isBuiltIn(s.type) || s.type === "hero" || hasContent(s.type as SectionId, portfolio.content)
  })
}

/** Template defaults merged with the user's own heading text. */
export function useHeading(id: SectionId, defaults: Required<Pick<SectionHeading, "title">> & SectionHeading) {
  const custom = useContent().headings[id] ?? {}
  return {
    eyebrow: custom.eyebrow || defaults.eyebrow || "",
    title: custom.title || defaults.title,
    intro: custom.intro || defaults.intro || "",
  }
}

export type NavItem = { page: PageId; label: string }

/** Pages that have something to show, with the user's labels, for the site navigation. */
export function useNav(): NavItem[] {
  const { portfolio } = useSite()
  const { nav } = portfolio.design
  const items: NavItem[] = []
  if (nav.work.visible && portfolio.content.projects.length > 0) items.push({ page: "work", label: nav.work.label || "Work" })
  if (nav.about.visible && renderable("about", portfolio).length > 0) items.push({ page: "about", label: nav.about.label || "About" })
  if (nav.services.visible && renderable("services", portfolio).length > 0) items.push({ page: "services", label: nav.services.label || "Services" })
  if (nav.contact.visible) items.push({ page: "contact", label: nav.contact.label || "Contact" })
  return items
}

export function useFeatured(limit?: number): Project[] {
  const { projects } = useContent()
  const featured = projects.filter((p) => p.featured)
  const list = featured.length ? featured : projects
  return limit ? list.slice(0, limit) : list
}

export function paragraphs(text: string) {
  return text.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "·"
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? ""
}

export const availabilityLabel = { available: "Available for work", limited: "Limited availability", booked: "Fully booked" } as const

export function categories(projects: Project[]) {
  return [...new Set(projects.map((p) => p.category).filter(Boolean))]
}

export function neighbours(projects: Project[], slug: string) {
  const i = projects.findIndex((p) => p.slug === slug)
  if (i < 0 || projects.length < 2) return { prev: null, next: null }
  return { prev: projects[(i - 1 + projects.length) % projects.length], next: projects[(i + 1) % projects.length] }
}
