"use client"

import { useCallback, useMemo } from "react"
import { useLocalStore } from "@/lib/local-store"
import { normalizePortfolio } from "@/lib/portfolio/schema"
import type { Portfolio } from "@/lib/portfolio/types"

// Snapshots of a portfolio: "published" (what visitors see) and "saved" (restore
// points). The working draft lives in usePortfolios(); editing it never changes
// a published snapshot. TODO(supabase): store versions server-side.

export type VersionKind = "published" | "saved"
export type Version = { id: string; portfolioId: string; kind: VersionKind; at: string; label: string; doc: Portfolio }

const MAX_PER_PORTFOLIO = 15

function parse(raw: unknown): Version | null {
  if (!raw || typeof raw !== "object") return null
  const v = raw as Record<string, unknown>
  const doc = normalizePortfolio(v.doc)
  if (!doc || typeof v.id !== "string" || typeof v.at !== "string") return null
  return { id: v.id, portfolioId: doc.id, kind: v.kind === "published" ? "published" : "saved", at: v.at, label: typeof v.label === "string" ? v.label.slice(0, 80) : "", doc }
}

export function useVersions(portfolioId: string) {
  const [raw, setRaw] = useLocalStore("portfolioVersions")
  const versions = useMemo(
    () => (Array.isArray(raw) ? raw.map(parse).filter((v): v is Version => v !== null && v.portfolioId === portfolioId) : []).sort((a, b) => b.at.localeCompare(a.at)),
    [raw, portfolioId],
  )
  const published = versions.find((v) => v.kind === "published") ?? null

  /** Throws when browser storage is full. */
  const add = useCallback(
    (kind: VersionKind, doc: Portfolio, label: string) => {
      const at = new Date().toISOString()
      const v: Version = { id: `v-${Date.now().toString(36)}`, portfolioId, kind, at, label, doc }
      setRaw((prev) => {
        const list = (Array.isArray(prev) ? prev : []).map(parse).filter((x): x is Version => x !== null)
        const mine = [v, ...list.filter((x) => x.portfolioId === portfolioId)].slice(0, MAX_PER_PORTFOLIO)
        return [...mine, ...list.filter((x) => x.portfolioId !== portfolioId)]
      })
      return v
    },
    [portfolioId, setRaw],
  )

  const remove = useCallback(
    (id: string) => setRaw((prev) => (Array.isArray(prev) ? prev.filter((x) => (x as { id?: string })?.id !== id) : [])),
    [setRaw],
  )

  return { versions, published, add, remove }
}
