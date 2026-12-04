import type { TemplateId } from "@/lib/portfolio/types"
import { automatex } from "./automatex"
import { devcraft } from "./devcraft"
import { dimension } from "./dimension"
import { growthlab } from "./growthlab"
import { lensfolio } from "./lensfolio"
import { motionframe } from "./motionframe"
import { proassist } from "./proassist"
import { studiocanvas } from "./studiocanvas"
import type { TemplateDefinition } from "./types"
import { wordfolio } from "./wordfolio"

export const templateRegistry: Record<TemplateId, TemplateDefinition> = {
  devcraft,
  studiocanvas,
  growthlab,
  motionframe,
  wordfolio,
  lensfolio,
  dimension,
  proassist,
  automatex,
}
