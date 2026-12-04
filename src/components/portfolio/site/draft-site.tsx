"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { ArrowLeft, Pencil } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { parseRoute } from "@/lib/portfolio/routes"
import { getTemplate } from "@/lib/portfolio/templates"
import { usePortfolios } from "../use-portfolios"
import { FullPreview } from "./full-preview"

const noop = () => () => {}

/** /site/draft/<id>: full-page preview of a portfolio saved in this browser. */
export function DraftSite({ id, path }: { id: string; path: string[] }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const { portfolios } = usePortfolios()
  if (!mounted) return null
  const portfolio = portfolios.find((p) => p.id === id)
  const route = parseRoute(path)
  if (!portfolio || !route) {
    return (
      <div className="grid min-h-svh place-items-center bg-canvas p-6 text-center">
        <div>
          <h1 className="font-display text-2xl font-bold">This preview isn&apos;t available here</h1>
          <p className="mt-2 max-w-md text-sm text-ink-soft">Draft portfolios are saved in the browser that created them. Open this link from that browser, or go back to your portfolios.</p>
          <Link href="/portfolio" className={buttonVariants({ variant: "pine", className: "mt-5" })}>Your portfolios</Link>
        </div>
      </div>
    )
  }
  return (
    <FullPreview
      portfolio={portfolio}
      base={`/site/draft/${id}`}
      initialRoute={route}
      mode="draft"
      bar={
        <>
          <Link href={`/editor/${id}`} className="inline-flex shrink-0 items-center gap-1.5 font-medium text-ink-500 hover:text-ink-900">
            <ArrowLeft className="size-4" aria-hidden /> <span className="hidden sm:inline">Editor</span>
          </Link>
          <span className="truncate font-semibold">{portfolio.content.profile.name || "Untitled portfolio"}</span>
          <span className="hidden truncate rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-700 md:inline">
            Private draft preview · {getTemplate(portfolio.design.template).name}
          </span>
        </>
      }
      actions={
        <Link href={`/editor/${id}`} className={buttonVariants({ size: "sm", variant: "pine" })}>
          <Pencil data-icon="inline-start" /> Edit
        </Link>
      }
    />
  )
}
