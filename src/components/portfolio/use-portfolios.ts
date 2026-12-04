"use client"

import { useCallback, useMemo } from "react"
import { useLocalStore } from "@/lib/local-store"
import { normalizePortfolio } from "@/lib/portfolio/schema"
import type { Portfolio } from "@/lib/portfolio/types"

// DEMO PERSISTENCE: portfolios live in this browser's localStorage.
// TODO(supabase): persist to portfolio_projects (see CLAUDE.md §9 step 2).

/** Saved portfolios, validated and migrated from the v1 prototype shape. */
export function usePortfolios() {
  const [raw, setRaw] = useLocalStore("portfolios")
  const portfolios = useMemo(
    () => (Array.isArray(raw) ? raw.map(normalizePortfolio).filter((p): p is Portfolio => p !== null) : []),
    [raw],
  )

  /** Insert or replace by id. Throws if browser storage is full. */
  const upsert = useCallback(
    (p: Portfolio) =>
      setRaw((prev) => {
        const list = Array.isArray(prev) ? prev : []
        const i = list.findIndex((x) => (x as { id?: string })?.id === p.id)
        return i >= 0 ? list.map((x, j) => (j === i ? p : x)) : [p, ...list]
      }),
    [setRaw],
  )

  const remove = useCallback(
    (id: string) => setRaw((prev) => (Array.isArray(prev) ? prev.filter((x) => (x as { id?: string })?.id !== id) : [])),
    [setRaw],
  )

  return { portfolios, upsert, remove }
}

/** Client-only id (event handlers only; never during render). */
export function newPortfolioId() {
  return `pf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}
