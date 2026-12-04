import { emptyContent, slugify, templateDesign } from "../schema"
import type { Portfolio, PortfolioContent, Profile, TemplateId } from "../types"
import { automatexDemo } from "./automatex"
import { devcraftDemo } from "./devcraft"
import { dimensionDemo } from "./dimension"
import { growthlabDemo } from "./growthlab"
import { lensfolioDemo } from "./lensfolio"
import { motionframeDemo } from "./motionframe"
import { proassistDemo } from "./proassist"
import { studiocanvasDemo } from "./studiocanvas"
import { wordfolioDemo } from "./wordfolio"

export const demoContent: Record<TemplateId, PortfolioContent> = {
  devcraft: devcraftDemo,
  studiocanvas: studiocanvasDemo,
  growthlab: growthlabDemo,
  motionframe: motionframeDemo,
  wordfolio: wordfolioDemo,
  lensfolio: lensfolioDemo,
  dimension: dimensionDemo,
  proassist: proassistDemo,
  automatex: automatexDemo,
}

/** The template's showcase site (gallery previews and /site/demo/<id>). */
export function demoPortfolio(template: TemplateId): Portfolio {
  return {
    version: 3,
    id: `demo-${template}`,
    slug: template,
    createdAt: "",
    updatedAt: "",
    content: demoContent[template],
    design: templateDesign(template),
  }
}

type NewPortfolio = {
  id: string
  now: string
  template: TemplateId
  profile: Pick<Profile, "name" | "headline" | "intro" | "email" | "location">
  /** Copy the template's example projects, services etc. Every copied item stays labelled "Sample". */
  withSamples: boolean
}

export function createPortfolio({ id, now, template, profile, withSamples }: NewPortfolio): Portfolio {
  const base = withSamples ? structuredClone(demoContent[template]) : emptyContent()
  const empty = emptyContent()
  const content: PortfolioContent = {
    ...base,
    // The visitor-facing identity is always the user's own, never the demo person's.
    profile: { ...empty.profile, ...profile, bio: profile.intro },
    // Figures and trust lines are claims; only copy them as labelled samples.
    stats: withSamples ? base.stats : [],
    seo: { title: `${profile.name}${profile.headline ? ` | ${profile.headline}` : ""}`, description: profile.intro.slice(0, 160) },
  }
  return { version: 3, id, slug: slugify(profile.name), createdAt: now, updatedAt: now, content, design: templateDesign(template) }
}
