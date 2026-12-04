import { TemplatesProvider } from "@/components/portfolio/templates-context"
import { BodyClass } from "@/components/portfolio/site/body-class"
import { portfolioFontVars } from "@/components/portfolio/site/fonts"
import { getSiteSettings } from "@/lib/site/store"

// Full-screen visual editor: no workspace shell, just the template fonts and the
// admin-managed template list. Auth gating for /editor is in src/proxy.ts.
export default async function BuilderLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings()
  return (
    <TemplatesProvider settings={settings.templates}>
      <BodyClass className={portfolioFontVars} />
      <div className={portfolioFontVars}>{children}</div>
    </TemplatesProvider>
  )
}
