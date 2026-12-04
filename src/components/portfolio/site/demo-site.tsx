"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import type { Portfolio, SiteRoute } from "@/lib/portfolio/types"
import { buttonVariants } from "@/components/ui/button"
import { FullPreview } from "./full-preview"

/** /site/demo/<template>: the template filled with its labelled sample content. */
export function DemoSite({ portfolio, route, name }: { portfolio: Portfolio; route: SiteRoute; name: string }) {
  const id = portfolio.design.template
  return (
    <FullPreview
      portfolio={portfolio}
      base={`/site/demo/${id}`}
      initialRoute={route}
      mode="demo"
      bar={
        <>
          <Link href="/portfolio/themes" className="inline-flex shrink-0 items-center gap-1.5 font-medium text-ink-500 hover:text-ink-900">
            <ArrowLeft className="size-4" aria-hidden /> <span className="hidden sm:inline">Templates</span>
          </Link>
          <span className="truncate font-semibold">{name}</span>
          <span className="hidden truncate rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 md:inline">
            Demo · sample content, not a real person or client
          </span>
        </>
      }
      actions={
        <Link href={`/portfolio/new?template=${id}`} className={buttonVariants({ size: "sm", variant: "pine" })}>
          Use template <ArrowRight data-icon="inline-end" />
        </Link>
      }
    />
  )
}
