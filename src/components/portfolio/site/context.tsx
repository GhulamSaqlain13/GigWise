"use client"

import { createContext, use, type AnchorHTMLAttributes, type MouseEvent } from "react"
import type { TemplateMeta } from "@/lib/portfolio/templates"
import type { EditablePage, Portfolio, SectionInstance, SiteRoute } from "@/lib/portfolio/types"

export type SiteMode = "demo" | "draft" | "editor" | "published"

/** Something on the canvas the editor can select. */
export type CanvasTarget =
  | { kind: "block"; id: string }
  | { kind: "item"; collection: "projects"; id: string }
  | { kind: "element"; blockId: string; elementId: string }

/**
 * Present only inside the visual editor. Templates never need to know about it:
 * <Editable>, <BlockFrame> and SiteLink use it to make the real site editable.
 */
export type EditorBridge = {
  /** False in preview mode: the site behaves exactly as for visitors. */
  editing: boolean
  selectedBlock: string | null
  selectedElement: string | null
  select: (target: CanvasTarget) => void
  /** Commit inline text. Paths: "profile.name", "heading:<type|blockId>:title", "data:<blockId>:<key>", "element:<blockId>:<elementId>". */
  editText: (path: string, value: string) => void
  /** Block-level actions from the canvas toolbar. */
  blockAction: (id: string, action: "up" | "down" | "duplicate" | "hide" | "delete") => void
  /** Open the section library to insert at a position on the current page. */
  openInsert: (index: number) => void
  /** A section or element is being dragged: show every drop target. */
  dragging: boolean
}

type SiteContextValue = {
  portfolio: Portfolio
  meta: TemplateMeta
  route: SiteRoute
  mode: SiteMode
  /** Navigate inside the site (client-side), optionally to a section anchor. */
  go: (route: SiteRoute, hash?: string) => void
  /** Real URL for the route so links work with middle-click and crawlers. */
  href: (route: SiteRoute) => string
  animate: boolean
  editor?: EditorBridge
}

const SiteContext = createContext<SiteContextValue | null>(null)
export const SiteProvider = SiteContext

export function useSite() {
  const ctx = use(SiteContext)
  if (!ctx) throw new Error("useSite must be used inside <PortfolioSite>")
  return ctx
}

/** The section instance currently rendering (library blocks and built-ins alike). */
export type BlockContextValue = { instance: SectionInstance; page: EditablePage; index: number }
export const BlockContext = createContext<BlockContextValue | null>(null)
export function useBlock() {
  return use(BlockContext)
}
/** 0-based position among the page's visible sections, hero excluded. */
export function useBlockIndex() {
  return use(BlockContext)?.index ?? 0
}

type SiteLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: SiteRoute; hash?: string }

/** Internal link: real href, client-side navigation on plain clicks. */
export function SiteLink({ to, hash, onClick, ...rest }: SiteLinkProps) {
  const { go, href, editor, portfolio } = useSite()
  const target = href(to) + (hash ? `#${hash}` : "")
  function handle(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e)
    // While editing, links select instead of navigating; project cards open the project.
    if (editor?.editing) {
      e.preventDefault()
      if (to.page === "project") {
        e.stopPropagation()
        const id = portfolio.content.projects.find((p) => p.slug === to.slug)?.id
        if (id) editor.select({ kind: "item", collection: "projects", id })
      }
      return
    }
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    go(to, hash)
  }
  return <a href={target} onClick={handle} {...rest} />
}
