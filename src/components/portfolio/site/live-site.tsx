"use client"

import type { Portfolio, SiteRoute } from "@/lib/portfolio/types"
import { FullPreview } from "./full-preview"

/** A published portfolio exactly as visitors see it: no Gigwise chrome. */
export function LiveSite({ portfolio, base, route }: { portfolio: Portfolio; base: string; route: SiteRoute }) {
  return <FullPreview portfolio={portfolio} base={base} initialRoute={route} mode="published" />
}
