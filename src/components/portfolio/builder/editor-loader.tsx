"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { Loader2 } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { usePortfolios } from "../use-portfolios"
import { Builder } from "./builder"

const noop = () => () => {}

/** Loads a draft saved in this browser and opens it in the builder. */
export function EditorLoader({ id }: { id: string }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const { portfolios, upsert } = usePortfolios()
  if (!mounted) return <div className="grid h-svh place-items-center"><Loader2 className="size-6 animate-spin text-ink-400" aria-label="Loading editor" /></div>
  const portfolio = portfolios.find((p) => p.id === id)
  if (!portfolio) {
    return (
      <div className="grid min-h-svh place-items-center bg-canvas p-6 text-center">
        <div className="max-w-md">
          <h1 className="font-display text-2xl font-bold">This portfolio isn&apos;t in this browser</h1>
          <p className="mt-2 text-sm text-ink-soft">Portfolios are saved in the browser that created them. Open it there, or create a new one.</p>
          <div className="mt-5 flex justify-center gap-2">
            <Link href="/portfolio/new" className={buttonVariants({ variant: "pine" })}>Create portfolio</Link>
            <Link href="/portfolio" className={buttonVariants({ variant: "outline" })}>Your portfolios</Link>
          </div>
        </div>
      </div>
    )
  }
  return <Builder initial={portfolio} save={upsert} />
}
