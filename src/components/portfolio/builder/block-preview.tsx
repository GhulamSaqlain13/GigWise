"use client"

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { newInstance } from "@/lib/portfolio/blocks"
import { demoContent } from "@/lib/portfolio/demo"
import { getTemplate } from "@/lib/portfolio/templates"
import type { Portfolio, PortfolioContent, SectionInstance } from "@/lib/portfolio/types"
import { BlockContext } from "../site/context"
import { BlockRenderer, SiteRoot } from "../site/site"
import { templateRegistry } from "../templates"

const noop = () => {}
const noHref = () => "#"

/** User content, with empty collections filled from the template's (labelled) sample content. */
export function previewContent(doc: Portfolio): PortfolioContent {
  const demo = demoContent[doc.design.template]
  const c = doc.content
  const pick = <K extends keyof PortfolioContent>(k: K) => ((Array.isArray(c[k]) && (c[k] as unknown[]).length) ? c[k] : demo[k])
  return {
    ...c,
    profile: { ...demo.profile, ...Object.fromEntries(Object.entries(c.profile).filter(([, v]) => (Array.isArray(v) ? v.length : Boolean(v)))) },
    stats: pick("stats"), skills: pick("skills"), services: pick("services"), projects: pick("projects"),
    experience: pick("experience"), process: pick("process"), testimonials: pick("testimonials"), faqs: pick("faqs"),
  }
}

/**
 * One section drawn by the real renderer at a desktop (or mobile) width, scaled to
 * fit its box. Mounts only when scrolled into view to keep the library light.
 */
export function BlockPreview({ doc, type, variant, width = 1200, maxHeight, className }: {
  doc: Portfolio
  type: string
  variant?: string
  width?: number
  maxHeight?: number
  className?: string
}) {
  const host = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [box, setBox] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = host.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect() } }, { rootMargin: "200px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (!visible) return
    const ro = new ResizeObserver(() => setBox({ w: host.current?.clientWidth ?? 0, h: inner.current?.offsetHeight ?? 0 }))
    if (host.current) ro.observe(host.current)
    if (inner.current) ro.observe(inner.current)
    return () => ro.disconnect()
  }, [visible])

  const portfolio = useMemo<Portfolio>(() => ({ ...doc, content: previewContent(doc) }), [doc])
  const instance = useMemo<SectionInstance>(() => newInstance(type, variant), [type, variant])
  const def = templateRegistry[getTemplate(doc.design.template).id]
  const scale = box.w ? box.w / width : 0
  const height = box.h * scale

  return (
    <div ref={host} aria-hidden className={className} style={{ height: maxHeight ? Math.min(height || maxHeight, maxHeight) : height || 120, overflow: "hidden", position: "relative" }}>
      {visible && (
        <div style={{ width, transform: `scale(${scale})`, transformOrigin: "top left", pointerEvents: "none" }} inert>
          <div ref={inner}>
            <SiteRoot portfolio={{ ...portfolio, design: { ...portfolio.design, animations: false } }} route={{ page: "home" }} mode="editor" go={noop} href={noHref} viewportHeight="auto">
              <BlockContext value={{ instance, page: "home", index: 1 }}>
                <BlockRenderer instance={instance} page="home" def={def} />
              </BlockContext>
            </SiteRoot>
          </div>
        </div>
      )}
    </div>
  )
}
