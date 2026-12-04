import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { LiveSite } from "@/components/portfolio/site/live-site"
import { getPublishedSite } from "@/lib/portfolio/published"
import { parseRoute } from "@/lib/portfolio/routes"

type Params = { slug: string; path?: string[] }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params
  const site = await getPublishedSite(slug)
  if (!site) return { title: "Portfolio not found" }
  const { seo, profile } = site.content
  return {
    title: { absolute: seo.title || `${profile.name}${profile.headline ? ` | ${profile.headline}` : ""}` },
    description: seo.description || profile.intro.slice(0, 160),
    openGraph: { title: seo.title || profile.name, description: seo.description || profile.intro.slice(0, 160), type: "profile" },
  }
}

export default function PublishedPortfolioPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={null}>
      <Published params={params} />
    </Suspense>
  )
}

async function Published({ params }: { params: Promise<Params> }) {
  const { slug, path } = await params
  const route = parseRoute(path)
  const site = route ? await getPublishedSite(slug) : null
  if (!site || !route) notFound()
  return <LiveSite portfolio={site} base={`/p/${slug}`} route={route} />
}
