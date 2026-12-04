"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useSyncExternalStore } from "react"
import { Loader2 } from "lucide-react"
import { usePortfolios } from "@/components/portfolio/use-portfolios"
import { buttonVariants } from "@/components/ui/button"

const noop = () => () => {}

// The visual editor is full screen at /editor/<id>. This entry point (sidebar
// "Visual Editor", old links) opens the requested or most recent portfolio.
export default function PortfolioEditorRedirect() {
  return (
    <Suspense fallback={null}>
      <Redirect />
    </Suspense>
  )
}

function Redirect() {
  const router = useRouter()
  const id = useSearchParams().get("id")
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const { portfolios } = usePortfolios()
  const target = mounted ? (id ? portfolios.find((p) => p.id === id) : [...portfolios].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]) : undefined
  useEffect(() => {
    if (target) router.replace(`/editor/${target.id}`)
  }, [target, router])
  if (!mounted || target) return <div className="grid h-[50vh] place-items-center"><Loader2 className="size-5 animate-spin text-ink-400" aria-label="Opening editor" /></div>
  return (
    <div className="mx-auto mt-10 flex max-w-md flex-col items-center rounded-[20px] border border-dashed border-border-strong bg-card px-6 py-12 text-center">
      <h1 className="text-lg font-bold">No portfolio to edit yet</h1>
      <p className="mt-2 text-sm text-ink-soft">Create one in a minute, starting from any template.</p>
      <Link href="/portfolio/new" className={buttonVariants({ variant: "pine", className: "mt-5" })}>Create portfolio</Link>
    </div>
  )
}
