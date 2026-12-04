import type { Metadata } from "next"
import { Suspense } from "react"
import { DraftSite } from "@/components/portfolio/site/draft-site"

type Params = { id: string; path?: string[] }

// Drafts live in the visitor's own browser, so this page renders client-side
// and is never indexed. Public hosting will use /p/<slug> once portfolios
// are stored in Supabase.
export const metadata: Metadata = { title: "Portfolio preview", robots: { index: false, follow: false } }

export default function DraftPreviewPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={null}>
      <Draft params={params} />
    </Suspense>
  )
}

async function Draft({ params }: { params: Promise<Params> }) {
  const { id, path } = await params
  return <DraftSite id={id} path={path ?? []} />
}
