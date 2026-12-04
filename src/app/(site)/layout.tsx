import { portfolioFontVars } from "@/components/portfolio/site/fonts"

// Full-page portfolio sites (template demos, draft previews): no workspace shell.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <div className={portfolioFontVars}>{children}</div>
}
