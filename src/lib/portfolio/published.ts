import "server-only"
import { cacheTag } from "next/cache"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import { isSupabaseConfigured, supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env"
import { normalizePortfolio } from "./schema"
import type { Portfolio } from "./types"

export const siteTag = (slug: string) => `portfolio-site:${slug}`

/** A published site by address. Public data, cached until the owner republishes. */
export async function getPublishedSite(slug: string): Promise<Portfolio | null> {
  "use cache"
  cacheTag(siteTag(slug))
  if (!isSupabaseConfigured) return null
  // Anonymous client: no cookies inside a cached function, and RLS allows public reads.
  const supabase = createSupabaseClient(supabaseUrl, supabasePublishableKey, { auth: { persistSession: false } })
  const { data } = await supabase.from("portfolio_sites").select("document").eq("slug", slug).maybeSingle()
  return data ? normalizePortfolio(data.document) : null
}
