import type { Metadata } from "next"
import { Suspense } from "react"
import { LocalPublishedSite } from "@/components/portfolio/site/local-published"

type Params = { id: string; path?: string[] }

// Without online publishing, the published version lives in the owner's browser.
export const metadata: Metadata = { title: "Published portfolio (this browser)", robots: { index: false, follow: false } }

export default function LocalPublishedPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={null}>
      <Local params={params} />
    </Suspense>
  )
}

async function Local({ params }: { params: Promise<Params> }) {
  const { id, path } = await params
  return <LocalPublishedSite id={id} path={path ?? []} />
}
