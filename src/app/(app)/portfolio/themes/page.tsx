import type { Metadata } from "next"
import { StudioHeader } from "@/components/portfolio/studio-header"
import { TemplateGallery } from "@/components/portfolio/template-gallery"

export const metadata: Metadata = { title: "Portfolio templates" }

export default function TemplatesPage() {
  return (
    <>
      <StudioHeader
        eyebrow="Template gallery"
        title="Find a design that fits your work."
        description="Browse by what you do or by the look you want. Preview each one as a real site, then make it yours."
      />
      <TemplateGallery />
    </>
  )
}
