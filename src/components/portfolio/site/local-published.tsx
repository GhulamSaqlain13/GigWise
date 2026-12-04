"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { buttonVariants } from "@/components/ui/button"
import { parseRoute } from "@/lib/portfolio/routes"
import { useVersions } from "../use-versions"
import { FullPreview } from "./full-preview"

const noop = () => () => {}

/** The latest published version saved in this browser (demo mode publishing). */
export function LocalPublishedSite({ id, path }: { id: string; path: string[] }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const { published } = useVersions(id)
  const route = parseRoute(path)
  if (!mounted) return null
  if (!published || !route) {
    return (
      <div className="grid min-h-svh place-items-center bg-canvas p-6 text-center">
        <div className="max-w-md">
          <h1 className="font-display text-2xl font-bold">Nothing published here</h1>
          <p className="mt-2 text-sm text-ink-soft">Publish from the editor first. Published versions are kept in the browser that published them.</p>
          <Link href={`/editor/${id}`} className={buttonVariants({ variant: "pine", className: "mt-5" })}>Open the editor</Link>
        </div>
      </div>
    )
  }
  return (
    <FullPreview
      portfolio={published.doc}
      base={`/site/published/${id}`}
      initialRoute={route}
      mode="published"
      bar={
        <span className="truncate text-[13px]">
          <strong>Published version</strong> <span className="text-ink-500">· visible in this browser only. Online publishing needs Supabase.</span>
        </span>
      }
    />
  )
}
