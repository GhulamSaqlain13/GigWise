import { emptyProfile, slugify } from "../schema"
import type { Experience, Faq, Media, PortfolioContent, Profile, Project, Ratio, Service, Stat, Step, TemplateId, Testimonial } from "../types"

// Demo content builders. Every demo project, service, figure and testimonial is
// marked `sample` so templates label it; none of it describes a real client.
// Photos: CC0 images from StockSnap via Openverse (public/portfolio-demo/credits.json).

export const img = (tpl: TemplateId, name: string, alt: string, ratio?: Ratio): Media => ({
  kind: "image", src: `/portfolio-demo/${tpl}/${name}.webp`, alt, ratio,
})

let n = 0
const uid = (p: string) => `${p}-${++n}`

export function profile(p: Partial<Profile>): Profile {
  return { ...emptyProfile(), ...p }
}

export function project(p: Partial<Project> & Pick<Project, "title">): Project {
  return {
    id: uid("pr"), slug: slugify(p.title), category: "", summary: "", year: "", client: "", role: "",
    cover: null, gallery: [], tags: [], results: [], challenge: "", approach: "", outcome: "",
    highlights: [], links: [], featured: true, sample: true, ...p,
  }
}

export const stat = (value: string, label: string): Stat => ({ id: uid("st"), value, label, sample: true })
export const service = (title: string, summary: string, deliverables: string[], price = "", turnaround = ""): Service => ({
  id: uid("sv"), title, summary, deliverables, price, turnaround, sample: true,
})
export const step = (title: string, description: string): Step => ({ id: uid("ps"), title, description })
export const quote = (quote: string, author: string, role: string): Testimonial => ({ id: uid("tm"), quote, author, role, sample: true })
export const faq = (question: string, answer: string): Faq => ({ id: uid("fq"), question, answer })
export const job = (title: string, org: string, period: string, summary: string, kind: Experience["kind"] = "work"): Experience => ({
  id: uid("ex"), kind, title, org, period, summary, sample: true,
})
export const skills = (groups: Record<string, string[]>) =>
  Object.entries(groups).map(([name, items]) => ({ id: uid("sk"), name, items }))
export const link = (label: string, url: string) => ({ id: uid("ln"), label, url })

export function content(c: Omit<PortfolioContent, "headings" | "seo" | "library"> & Partial<Pick<PortfolioContent, "headings" | "seo" | "library">>): PortfolioContent {
  return {
    headings: {},
    library: [],
    seo: { title: `${c.profile.name} | ${c.profile.headline}`, description: c.profile.intro.slice(0, 160) },
    ...c,
  }
}
