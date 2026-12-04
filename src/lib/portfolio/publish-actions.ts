"use server"

import { updateTag } from "next/cache"
import { getCurrentUser } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/supabase/env"
import { siteTag } from "./published"
import { SLUG_PATTERN, normalizePortfolio } from "./schema"

export type PublishResult = { ok: true; slug: string; publishedAt: string } | { ok: false; error: string }

// Addresses that would collide with app routes or look official.
const RESERVED = new Set(["admin", "api", "app", "auth", "dashboard", "editor", "gigwise", "help", "login", "p", "portfolio", "settings", "signup", "site", "support", "www"])
const MAX_BYTES = 4_500_000

/** Publish (or republish) the given draft at /p/<slug>. The draft passed in becomes the live version. */
export async function publishPortfolio(raw: unknown): Promise<PublishResult> {
  if (!isSupabaseConfigured) return { ok: false, error: "Online publishing needs a connected Supabase project." }
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: "Sign in to publish your portfolio." }
  const doc = normalizePortfolio(raw)
  if (!doc) return { ok: false, error: "This portfolio couldn't be read. Try exporting and importing it again." }
  if (!SLUG_PATTERN.test(doc.slug) || RESERVED.has(doc.slug)) return { ok: false, error: "Choose a web address of 3–60 letters, numbers or dashes." }
  if (JSON.stringify(doc).length > MAX_BYTES) {
    return { ok: false, error: "This portfolio is too large to publish. Replace some uploaded images with image links, or remove unused ones from the Media tab." }
  }

  const supabase = await createClient()
  const { data: taken } = await supabase.from("portfolio_sites").select("user_id, portfolio_key").eq("slug", doc.slug).maybeSingle()
  if (taken && (taken.user_id !== user.id || taken.portfolio_key !== doc.id)) return { ok: false, error: "That web address is already taken. Try another." }
  const { data: previous } = await supabase.from("portfolio_sites").select("slug").eq("user_id", user.id).eq("portfolio_key", doc.id).maybeSingle()

  const publishedAt = new Date().toISOString()
  const { error } = await supabase
    .from("portfolio_sites")
    .upsert({ user_id: user.id, portfolio_key: doc.id, slug: doc.slug, document: doc, published_at: publishedAt }, { onConflict: "user_id,portfolio_key" })
  if (error) return { ok: false, error: error.code === "23505" ? "That web address is already taken. Try another." : "Publishing failed. Please try again." }

  updateTag(siteTag(doc.slug))
  if (previous?.slug && previous.slug !== doc.slug) updateTag(siteTag(previous.slug))
  return { ok: true, slug: doc.slug, publishedAt }
}

export async function unpublishPortfolio(portfolioId: unknown): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || typeof portfolioId !== "string") return { ok: false, error: "Nothing to unpublish." }
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: "Sign in first." }
  const supabase = await createClient()
  const { data } = await supabase.from("portfolio_sites").delete().eq("user_id", user.id).eq("portfolio_key", portfolioId.slice(0, 60)).select("slug")
  data?.forEach((row) => updateTag(siteTag(row.slug)))
  return { ok: true }
}
