import {
  Bricolage_Grotesque, Cormorant_Garamond, DM_Sans, Fraunces, Geist, Geist_Mono, Instrument_Sans,
  Libre_Baskerville, Outfit, Playfair_Display, Sora, Space_Grotesk,
} from "next/font/google"

// Portfolio template fonts (lib/portfolio/themes.ts → fonts). Inter, Manrope and
// Plus Jakarta Sans come from the root layout. preload: false so a page only
// downloads the families its portfolio actually uses.
// next/font needs literal options, so each call spells them out.
const space = Space_Grotesk({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-space" })
const dm = DM_Sans({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-dm" })
const sora = Sora({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-sora" })
const outfit = Outfit({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-outfit" })
const instrument = Instrument_Sans({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-instrument" })
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-bricolage" })
const geist = Geist({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-geist" })
const mono = Geist_Mono({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-mono" })
const playfair = Playfair_Display({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-playfair" })
const cormorant = Cormorant_Garamond({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-cormorant", weight: ["300", "400", "500", "600"], style: ["normal", "italic"] })
const baskerville = Libre_Baskerville({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-baskerville", weight: ["400", "700"], style: ["normal", "italic"] })
const fraunces = Fraunces({ subsets: ["latin"], preload: false, display: "swap", variable: "--font-pf-fraunces", style: ["normal", "italic"] })

export const portfolioFontVars = [space, dm, sora, outfit, instrument, bricolage, geist, mono, playfair, cormorant, baskerville, fraunces]
  .map((f) => f.variable)
  .join(" ")
