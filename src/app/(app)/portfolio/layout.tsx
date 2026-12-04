import { portfolioFontVars } from "@/components/portfolio/site/fonts"

// Template fonts for the live previews in Portfolio Studio.
export default function PortfolioLayout({ children }: LayoutProps<"/portfolio">) {
  return <div className={portfolioFontVars}>{children}</div>
}
