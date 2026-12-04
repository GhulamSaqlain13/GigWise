"use client"

import { createContext, use, useMemo, type ReactNode } from "react"
import { getTemplate, type TemplateMeta } from "@/lib/portfolio/templates"
import { defaultTemplateSettings, type TemplateSetting } from "@/lib/site/schema"

type TemplatesContextValue = {
  /** Templates users can pick, in the admin's order, with the admin's names. */
  templates: TemplateMeta[]
  /** Resolve any template, including hidden ones an existing portfolio already uses. */
  getTemplate: (id: string) => TemplateMeta
}

function build(settings: TemplateSetting[]): TemplatesContextValue {
  const merged = settings.map((s) => ({ ...getTemplate(s.id), name: s.name, tagline: s.tagline || getTemplate(s.id).tagline, hidden: s.hidden }))
  return {
    templates: merged.filter((t) => !t.hidden),
    getTemplate: (id) => merged.find((t) => t.id === id) ?? getTemplate(id),
  }
}

const TemplatesContext = createContext<TemplatesContextValue>(build(defaultTemplateSettings))

/** Portfolio templates as configured by the super admin (plain data from the server). */
export function TemplatesProvider({ settings, children }: { settings: TemplateSetting[]; children: ReactNode }) {
  const value = useMemo(() => build(settings), [settings])
  return <TemplatesContext value={value}>{children}</TemplatesContext>
}

export function useTemplates() {
  return use(TemplatesContext)
}

