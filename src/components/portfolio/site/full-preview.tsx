"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Monitor, Smartphone, Tablet } from "lucide-react"
import { parseRoute, routePath } from "@/lib/portfolio/routes"
import type { Portfolio, SiteRoute } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import type { SiteMode } from "./context"
import { DeviceFrame, devices, type Device } from "./device-frame"
import { PortfolioSite } from "./site"

const icons = { desktop: Monitor, tablet: Tablet, mobile: Smartphone }

/**
 * Full-page site with a slim Gigwise bar. Pages switch client-side and the URL
 * follows (history.pushState), so links are shareable and Back works.
 */
export function FullPreview({ portfolio, base, initialRoute, mode, bar, actions }: {
  portfolio: Portfolio
  base: string
  initialRoute: SiteRoute
  mode: SiteMode
  /** Gigwise bar content. Omit for published sites (visitors see only the portfolio). */
  bar?: ReactNode
  actions?: ReactNode
}) {
  const [route, setRoute] = useState(initialRoute)
  const [device, setDevice] = useState<Device>("desktop")
  const scroller = useRef<HTMLDivElement>(null)
  const pendingHash = useRef<string | null>(null)

  const href = useCallback((r: SiteRoute) => routePath(r, base), [base])
  const go = useCallback(
    (r: SiteRoute, hash?: string) => {
      pendingHash.current = hash ?? null
      setRoute(r)
      window.history.pushState(null, "", href(r) + (hash ? `#${hash}` : ""))
    },
    [href],
  )

  // Scroll after the new page has rendered.
  useEffect(() => {
    const hash = pendingHash.current
    pendingHash.current = null
    const el = hash ? document.getElementById(hash) : null
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
    else if (device === "desktop") window.scrollTo({ top: 0 })
    else scroller.current?.scrollTo({ top: 0 })
  }, [route, device])

  useEffect(() => {
    const onPop = () => {
      const rest = window.location.pathname.slice(base.length).split("/").filter(Boolean)
      const r = parseRoute(rest)
      if (r) setRoute(r)
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [base])

  const site = (vh?: string) => <PortfolioSite portfolio={portfolio} route={route} mode={mode} go={go} href={href} viewportHeight={vh} />

  if (bar === undefined) return site()

  return (
    <div className="min-h-svh bg-ink-100">
      <div className="relative z-40 flex h-13 items-center justify-between gap-3 border-b border-ink-200 bg-white px-3 font-sans text-[13px] text-ink-900 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">{bar}</div>
        <div className="flex shrink-0 items-center gap-2">
          <div role="group" aria-label="Preview size" className="hidden rounded-[10px] bg-ink-100 p-0.5 sm:flex">
            {(Object.keys(devices) as Device[]).map((d) => {
              const Icon = icons[d]
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={device === d}
                  aria-label={devices[d].label}
                  title={devices[d].label}
                  onClick={() => setDevice(d)}
                  className={cn("grid size-8 place-items-center rounded-[8px] text-ink-500 transition-colors hover:text-ink-900", device === d && "bg-white text-ink-900 shadow-sm")}
                >
                  <Icon className="size-4" aria-hidden />
                </button>
              )
            })}
          </div>
          {actions}
        </div>
      </div>
      {device === "desktop" ? (
        site()
      ) : (
        <DeviceFrame device={device} fitHeight scrollerRef={scroller} className="h-[calc(100svh-3.25rem)] p-4 sm:p-6">
          {(vh) => site(vh)}
        </DeviceFrame>
      )}
    </div>
  )
}
