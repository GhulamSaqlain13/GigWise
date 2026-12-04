"use client"

import { useMemo, type CSSProperties, type ReactNode } from "react"
import { MotionConfig } from "motion/react"
import { getBlock, isBuiltIn } from "@/lib/portfolio/blocks"
import { getTemplate } from "@/lib/portfolio/templates"
import { contrast, cornerRadii, effectiveAccent, fontStack, getPalette, readableOn, textScales } from "@/lib/portfolio/themes"
import type { Design, EditablePage, Media, Portfolio, ProjectLayout, SectionId, SectionInstance, SiteRoute } from "@/lib/portfolio/types"
import { libraryRenderers } from "../blocks/library"
import { EmptyHint } from "../blocks/shared"
import { templateRegistry } from "../templates"
import type { TemplateDefinition } from "../templates/types"
import { BlockFrame, HiddenBlock, InsertPoint } from "./block-frame"
import { BlockContext, SiteLink, SiteProvider, useSite, type EditorBridge, type SiteMode } from "./context"
import { hasContent } from "./use-content"

const mix = (a: string, pct: number, b: string) => `color-mix(in oklab, ${a} ${pct}%, ${b})`

/** CSS variables every template reads. Changing the design re-themes the whole site. */
export function siteVars(design: Design): CSSProperties {
  const pal = getPalette(design.template, design.palette)
  const accent = effectiveAccent(pal, design.accent)
  const radius = cornerRadii[design.corners]
  // Custom background/text only when they stay readable together; otherwise the palette wins.
  const custom = design.background || design.textColor
  const bg = design.background || pal.bg
  const text = design.textColor || pal.text
  const ok = !custom || contrast(bg, text) >= 4.5
  return {
    "--pf-bg": ok ? bg : pal.bg,
    "--pf-surface": ok && custom ? mix(text, 4, bg) : pal.surface,
    "--pf-text": ok ? text : pal.text,
    "--pf-muted": ok && custom ? mix(text, 62, bg) : pal.muted,
    "--pf-border": ok && custom ? mix(text, 14, bg) : pal.border,
    "--pf-accent": accent,
    "--pf-on-accent": readableOn(accent),
    "--pf-soft": mix(accent, 12, ok ? bg : pal.bg),
    "--pf-heading": fontStack(design.headingFont),
    "--pf-body": fontStack(design.bodyFont),
    "--pf-scale": textScales[design.textScale],
    "--pf-radius": radius.card,
    "--pf-radius-btn": radius.button,
    colorScheme: pal.dark ? "dark" : "light",
  } as CSSProperties
}

/** Drop half-filled media (no source yet) so templates never render empty tags. */
function forDisplay(p: Portfolio): Portfolio {
  const ok = (m: Media | null) => (m && m.src ? m : null)
  const c = p.content
  return {
    ...p,
    content: {
      ...c,
      profile: { ...c.profile, photo: ok(c.profile.photo), heroMedia: ok(c.profile.heroMedia), socials: c.profile.socials.filter((s) => s.url) },
      projects: c.projects.map((pr) => ({ ...pr, cover: ok(pr.cover), gallery: pr.gallery.filter((m) => m.src), links: pr.links.filter((l) => l.url) })),
    },
  }
}

type SiteRootProps = {
  portfolio: Portfolio
  route: SiteRoute
  mode: SiteMode
  go: (route: SiteRoute, hash?: string) => void
  href: (route: SiteRoute) => string
  /** Height of the visible viewport (editor frames pass their own). */
  viewportHeight?: string
  editor?: EditorBridge
  children: ReactNode
}

/** Provider + themed root element. Shared by full sites and single-section previews. */
export function SiteRoot({ portfolio: raw, route, mode, go, href, viewportHeight = "100svh", editor, children }: SiteRootProps) {
  const portfolio = useMemo(() => forDisplay(raw), [raw])
  const meta = getTemplate(portfolio.design.template)
  const style = useMemo(() => ({ ...siteVars(portfolio.design), "--pf-vh": viewportHeight }) as CSSProperties, [portfolio.design, viewportHeight])
  const value = useMemo(
    () => ({ portfolio, meta, route, mode, go, href, animate: portfolio.design.animations, editor }),
    [portfolio, meta, route, mode, go, href, editor],
  )
  return (
    <SiteProvider value={value}>
      <MotionConfig reducedMotion="user">
        <div
          data-template={meta.id}
          data-images={portfolio.design.imageTreatment}
          className="@container relative isolate min-h-(--pf-vh) overflow-x-clip bg-(--pf-bg) pf-body fs-16 leading-relaxed text-(--pf-text) antialiased selection:bg-(--pf-accent) selection:text-(--pf-on-accent)"
          style={style}
        >
          {children}
        </div>
      </MotionConfig>
    </SiteProvider>
  )
}

type PortfolioSiteProps = Omit<SiteRootProps, "children">

export function PortfolioSite(props: PortfolioSiteProps) {
  const def = templateRegistry[getTemplate(props.portfolio.design.template).id]
  return (
    <SiteRoot {...props}>
      <def.Shell>
        <Page def={def} route={props.route} />
      </def.Shell>
    </SiteRoot>
  )
}

/** Renders one placed section: built-ins via the template, library blocks via the template's kit. */
export function BlockRenderer({ instance, page, def }: { instance: SectionInstance; page: EditablePage; def: TemplateDefinition }) {
  const site = useSite()
  const blockDef = getBlock(instance.type)
  if (!blockDef) return null
  if (!isBuiltIn(instance.type)) {
    const Renderer = libraryRenderers[instance.type]
    return Renderer ? <Renderer instance={instance} kit={def.kit} /> : null
  }
  if (instance.type === "hero") return <def.Hero />
  const type = instance.type as SectionId
  if (!hasContent(type, site.portfolio.content)) {
    return site.editor?.editing ? (
      <def.kit.Section id={instance.id}>
        <EmptyHint>{blockDef.name} has nothing to show yet. Select it and add content in the panel on the right.</EmptyHint>
      </def.kit.Section>
    ) : null
  }
  const Section = def.sections[type]
  const body = <Section variant={page === "home" ? "home" : "page"} />
  // A projects section can use its own layout instead of the site default.
  if (type === "projects" && instance.variant) {
    const portfolio = { ...site.portfolio, design: { ...site.portfolio.design, projectLayout: instance.variant as ProjectLayout } }
    return <SiteProvider value={{ ...site, portfolio }}>{body}</SiteProvider>
  }
  return body
}

function PageSections({ def, page }: { def: TemplateDefinition; page: EditablePage }) {
  const { portfolio, editor } = useSite()
  const editing = Boolean(editor?.editing)
  const all = portfolio.design.pages[page]
  const shown = all.filter((s) => s.visible || editing)
  let index = 0
  return (
    <>
      {shown.map((instance, i) => {
        if (!instance.visible) return <HiddenBlock key={instance.id} instance={instance} />
        const position = instance.type === "hero" ? 0 : index++
        const at = all.indexOf(instance)
        return (
          <div key={instance.id} className="contents">
            {editing && instance.type !== "hero" && <InsertPoint index={at} />}
            <BlockContext value={{ instance, page, index: position }}>
              <BlockFrame instance={instance} first={at <= (all[0]?.type === "hero" ? 1 : 0)} last={at === all.length - 1}>
                <BlockRenderer instance={instance} page={page} def={def} />
              </BlockFrame>
            </BlockContext>
            {editing && i === shown.length - 1 && <InsertPoint index={all.length} />}
          </div>
        )
      })}
      {editing && shown.length === 0 && <InsertPoint index={0} />}
    </>
  )
}

function Page({ def, route }: { def: TemplateDefinition; route: SiteRoute }) {
  const { portfolio, editor } = useSite()
  if (route.page === "home") return <PageSections def={def} page="home" />
  const workOn = portfolio.content.projects.length > 0 && portfolio.design.nav.work.visible
  if (route.page === "project") return workOn ? <ProjectPage def={def} slug={route.slug} /> : <NotFound />
  if (route.page === "work") return workOn ? <><def.PageHeader page="work" /><def.WorkIndex /></> : <NotFound />
  const nav = portfolio.design.nav[route.page]
  if (!nav.visible && !editor?.editing) return <NotFound />
  return (
    <>
      <def.PageHeader page={route.page} />
      <PageSections def={def} page={route.page} />
    </>
  )
}

function ProjectPage({ def, slug }: { def: TemplateDefinition; slug: string }) {
  const { portfolio } = useSite()
  const project = portfolio.content.projects.find((p) => p.slug === slug)
  if (!project) return <NotFound />
  return <def.ProjectDetail key={project.id} project={project} />
}

function NotFound() {
  return (
    <section className="mx-auto grid min-h-[60cqi] max-w-xl place-items-center px-6 py-24 text-center">
      <div>
        <p className="pf-mono fs-12 tracking-widest text-(--pf-muted) uppercase">Page not found</p>
        <h1 className="mt-3 pf-heading fs-32 font-semibold">This page isn&apos;t part of the site.</h1>
        <SiteLink to={{ page: "home" }} className="mt-6 inline-block underline underline-offset-4 hover:text-(--pf-accent)">
          Back to the homepage
        </SiteLink>
      </div>
    </section>
  )
}
