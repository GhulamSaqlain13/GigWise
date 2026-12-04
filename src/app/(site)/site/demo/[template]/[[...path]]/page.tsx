import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { DemoSite } from "@/components/portfolio/site/demo-site"
import { demoContent, demoPortfolio } from "@/lib/portfolio/demo"
import { parseRoute } from "@/lib/portfolio/routes"
import { getTemplate, templates } from "@/lib/portfolio/templates"
import { TEMPLATE_IDS, type TemplateId } from "@/lib/portfolio/types"

type Params = { template: string; path?: string[] }

export function generateStaticParams(): Params[] {
  return TEMPLATE_IDS.flatMap((template) => [
    { template, path: [] },
    ...["work", "about", "services", "contact"].map((p) => ({ template, path: [p] })),
    ...demoContent[template].projects.map((p) => ({ template, path: ["work", p.slug] })),
  ])
}

const isTemplate = (id: string): id is TemplateId => (TEMPLATE_IDS as readonly string[]).includes(id)

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { template } = await params
  if (!isTemplate(template)) return {}
  const meta = getTemplate(template)
  return { title: `${meta.name} template demo`, description: meta.tagline }
}

export default function TemplateDemoPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense fallback={null}>
      <Demo params={params} />
    </Suspense>
  )
}

async function Demo({ params }: { params: Promise<Params> }) {
  const { template, path } = await params
  const route = parseRoute(path)
  if (!isTemplate(template) || !route) notFound()
  const meta = templates.find((t) => t.id === template)!
  return <DemoSite portfolio={demoPortfolio(template)} route={route} name={meta.name} />
}
