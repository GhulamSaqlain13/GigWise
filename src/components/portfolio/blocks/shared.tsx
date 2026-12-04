"use client"

import type { ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"
import type { SectionInstance } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { SiteLink, useSite } from "../site/context"
import { Editable } from "../site/editable"
import type { TemplateKit } from "../templates/types"

export type BlockProps = { instance: SectionInstance; kit: TemplateKit }

export const str = (v: unknown) => (typeof v === "string" ? v : "")
export const arr = <T,>(v: unknown) => (Array.isArray(v) ? (v as T[]) : [])

/** Inline-editable field of a block's own data. `key` may address a list item: "items.<id>.title". */
export function Field({ instance, k, multiline, placeholder }: { instance: SectionInstance; k: string; multiline?: boolean; placeholder?: string }) {
  return <Editable path={`data:${instance.id}:${k}`} value={readPath(instance.data, k)} multiline={multiline} placeholder={placeholder} />
}

export function readPath(data: Record<string, unknown>, k: string): string {
  const [key, itemId, field] = k.split(".")
  if (!itemId) return str(data[key])
  const item = arr<Record<string, unknown>>(data[key]).find((x) => x.id === itemId)
  return str(item?.[field])
}

/** Section wrapper with the template's heading. Heading hidden when empty (except while editing). */
export function Headed({ instance, kit, children, className, bodyClassName }: BlockProps & { children: ReactNode; className?: string; bodyClassName?: string }) {
  const { editor } = useSite()
  const d = instance.data
  const show = Boolean(str(d.title) || str(d.eyebrow) || str(d.intro) || editor?.editing)
  return (
    <kit.Section id={instance.id} className={className}>
      {show && <kit.Head id={instance.id} eyebrow={str(d.eyebrow)} title={str(d.title)} intro={str(d.intro)} />}
      <div className={cn(show && "mt-10 @4xl:mt-12", bodyClassName)}>{children}</div>
    </kit.Section>
  )
}

const isExternal = (url: string) => /^(https?:|mailto:)/.test(url)

/** A button or link: empty URL → the site's contact page; http/mailto → new tab. */
export function Action({ url, className, children }: { url: string; className: string; children: ReactNode }) {
  if (!url) return <SiteLink to={{ page: "contact" }} className={className}>{children}</SiteLink>
  if (isExternal(url)) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
        <ArrowUpRight className="size-4" aria-hidden />
      </a>
    )
  }
  return <a href={url} className={className}>{children}</a>
}

/** Shown only in the editor when a block has nothing to display yet. */
export function EmptyHint({ children }: { children: ReactNode }) {
  const { editor } = useSite()
  if (!editor?.editing) return null
  return (
    <div className="grid min-h-28 place-items-center rounded-(--pf-radius) border-2 border-dashed border-(--pf-border) p-6 text-center fs-14 text-(--pf-muted)">
      {children}
    </div>
  )
}
