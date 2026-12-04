import type { Metadata } from "next"
import { Suspense } from "react"
import { EditorLoader } from "@/components/portfolio/builder/editor-loader"

export const metadata: Metadata = { title: "Portfolio editor", robots: { index: false, follow: false } }

export default function EditorPage({ params }: PageProps<"/editor/[id]">) {
  return (
    <Suspense fallback={null}>
      <Loader params={params} />
    </Suspense>
  )
}

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EditorLoader id={id} />
}
