"use client"

import { useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { CurrentYear } from "@/components/marketing/current-year"
import type { PageId, Project } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { AvailabilityDot, ContactForm, FaqList, Reveal, SampleNote, SampleTag, SocialLinks } from "../site/bits"
import { SiteLink, useSite } from "../site/context"
import { Editable, headingPath } from "../site/editable"
import { MediaView, ProjectCover } from "../site/media"
import { categories, neighbours, paragraphs, useContent, useFeatured, useHeading, useNav } from "../site/use-content"
import type { SectionProps, TemplateDefinition } from "./types"

// Wordfolio: a magazine for one writer. Masthead, contents-style index, drop
// caps, pull quotes and a reading column sized for long text.

const wrap = "mx-auto w-full max-w-[1180px] px-5 @2xl:px-8"
const smallcaps = "fs-12 font-semibold tracking-[0.18em] uppercase"
const serif = "pf-heading"
const read = "max-w-[66ch]"
const dropcap = "first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:pf-heading first-letter:fs-[4.4em] first-letter:leading-[0.8] first-letter:font-bold first-letter:text-(--pf-accent)"
const btn = "inline-flex h-11 items-center gap-2 rounded-(--pf-radius-btn) px-5 fs-14 font-semibold tracking-wide transition-colors"
const solid = cn(btn, "bg-(--pf-text) text-(--pf-bg) hover:bg-(--pf-accent) hover:text-(--pf-on-accent)")
const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"]

function Shell({ children }: { children: ReactNode }) {
  const { portfolio, route } = useSite()
  const { profile } = portfolio.content
  const nav = useNav()
  const home = route.page === "home"
  return (
    <>
      {portfolio.design.backgroundDetail && (
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 hidden w-full max-w-[1180px] -translate-x-1/2 border-x border-(--pf-border) @6xl:block" />
      )}
      <header className={cn(wrap, "pt-5")}>
        <div className={cn(smallcaps, "flex flex-wrap items-center justify-between gap-3 border-b border-(--pf-border) pb-3 fs-11 text-(--pf-muted)")}>
          <span>{profile.location || "Writer"}</span>
          <AvailabilityDot className="normal-case tracking-normal fs-12" />
        </div>
        <div className={cn("border-b-4 border-double border-(--pf-text) text-center", home ? "py-8 @4xl:py-12" : "py-5")}>
          <SiteLink to={{ page: "home" }} className={cn(serif, "block leading-[0.95] font-bold tracking-[-0.02em]", home ? "fs-[clamp(2.75rem,9cqi,7.5rem)]" : "fs-[clamp(2rem,5cqi,3.5rem)]")}>
            {profile.name || "Your name"}
          </SiteLink>
          {home && profile.headline && <p className={cn(serif, "mt-3 fs-[clamp(1rem,1.8cqi,1.35rem)] text-(--pf-muted) italic")}>{profile.headline}</p>}
        </div>
        <nav aria-label="Main" className="border-b border-(--pf-border)">
          <ul className={cn(smallcaps, "flex flex-wrap justify-center gap-x-7 gap-y-2 py-3")}>
            {[{ page: "home" as const, label: "Front page" }, ...nav].map((item) => (
              <li key={item.page}>
                <SiteLink to={{ page: item.page }} aria-current={route.page === item.page ? "page" : undefined} className="hover:text-(--pf-accent) aria-[current=page]:text-(--pf-accent)">{item.label}</SiteLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>{children}</main>
      <footer className={cn(wrap, "mt-24 border-t-4 border-double border-(--pf-text) py-10 text-center")}>
        <p className={cn(serif, "fs-24 font-bold")}>{profile.name}</p>
        {profile.email && <a href={`mailto:${profile.email}`} className="mt-2 inline-block italic hover:text-(--pf-accent)">{profile.email}</a>}
        <SocialLinks className={cn(smallcaps, "mt-5 justify-center fs-11")} arrow={false} />
        <p className="mt-6 fs-12 text-(--pf-muted)">© <CurrentYear /> {profile.name}. All words reserved.</p>
      </footer>
    </>
  )
}

function Head({ id, eyebrow, title, intro, center }: { id: string; eyebrow: string; title: string; intro?: string; center?: boolean }) {
  return (
    <div className={cn("border-t border-(--pf-text) pt-4", center && "text-center")}>
      {eyebrow && <p className={cn(smallcaps, "text-(--pf-accent)")}><Editable path={headingPath(id, "eyebrow")} value={eyebrow} /></p>}
      <h2 id={`h-${id}`} className={cn(serif, "mt-3 fs-[clamp(1.9rem,4cqi,3.25rem)] leading-[1.08] font-bold tracking-[-0.015em] text-balance", center && "mx-auto max-w-3xl")}><Editable path={headingPath(id, "title")} value={title} /></h2>
      {intro && <p className={cn("mt-3 text-(--pf-muted) italic", center ? "mx-auto max-w-xl" : read)}><Editable path={headingPath(id, "intro")} value={intro} multiline /></p>}
    </div>
  )
}

function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className={cn("scroll-mt-6 py-14 @4xl:py-20", className)}>
      <div className={wrap}>{children}</div>
    </section>
  )
}

function Hero() {
  const { profile } = useContent()
  const featured = useFeatured(5)
  const [lead, ...more] = (profile.intro || "").split(/(?<=[.!?])\s/)
  const rest = more.join(" ")
  return (
    <section className={cn(wrap, "grid gap-12 py-12 @4xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @4xl:gap-14 @4xl:py-16")}>
      <Reveal>
        <p className={cn(smallcaps, "text-(--pf-accent)")}>The introduction</p>
        <h1 className={cn(serif, "mt-4 fs-[clamp(2.25rem,5.2cqi,4.25rem)] leading-[1.04] font-bold tracking-[-0.02em] text-balance")}>
          {lead || profile.headline || "Your introduction"}
        </h1>
        {rest && <p className={cn("mt-8 fs-18 leading-[1.75]", read, dropcap)}>{rest}</p>}
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <SiteLink to={{ page: "contact" }} className={solid}><Editable path="profile.primaryCta" value={profile.primaryCta} placeholder="Commission writing" /></SiteLink>
          <SiteLink to={{ page: "work" }} className="inline-flex items-center gap-1.5 font-semibold italic underline decoration-(--pf-accent) underline-offset-4 hover:text-(--pf-accent)"><Editable path="profile.secondaryCta" value={profile.secondaryCta} placeholder="Read samples" /> <ArrowRight className="size-4" aria-hidden /></SiteLink>
        </div>
      </Reveal>
      <Reveal delay={0.1} className="space-y-8">
        {(profile.heroMedia ?? profile.photo) && (
          <figure>
            <MediaView media={(profile.heroMedia ?? profile.photo)!} ratio="4/3" className="rounded-(--pf-radius)" eager />
            <figcaption className="mt-2 border-b border-(--pf-border) pb-2 fs-13 text-(--pf-muted) italic">{(profile.heroMedia ?? profile.photo)!.caption || (profile.heroMedia ?? profile.photo)!.alt}</figcaption>
          </figure>
        )}
        {featured.length > 0 && (
          <div className="border border-(--pf-text) p-5">
            <p className={smallcaps}>In this issue</p>
            <ol className="mt-3 divide-y divide-(--pf-border)">
              {featured.map((p, i) => (
                <li key={p.id}>
                  <SiteLink to={{ page: "project", slug: p.slug }} className="group flex items-baseline gap-3 py-2.5">
                    <span className={cn(serif, "w-6 shrink-0 text-(--pf-accent) italic")}>{i + 1}</span>
                    <span className={cn(serif, "flex-1 fs-17 leading-snug group-hover:text-(--pf-accent)")}>{p.title}</span>
                    <span className="hidden shrink-0 fs-12 text-(--pf-muted) @2xl:inline">{p.category}</span>
                  </SiteLink>
                </li>
              ))}
            </ol>
          </div>
        )}
      </Reveal>
    </section>
  )
}

function Entry({ project, index }: { project: Project; index: number }) {
  const byline = [project.client, project.category, project.year].filter(Boolean).join(" · ")
  return (
    <li className="border-b border-(--pf-border)">
      <SiteLink to={{ page: "project", slug: project.slug }} className="group grid gap-4 py-7 @3xl:grid-cols-[64px_minmax(0,1fr)_200px] @3xl:gap-8">
        <span className={cn(serif, "fs-32 leading-none text-(--pf-accent) italic")}>{String(index + 1).padStart(2, "0")}</span>
        <span className="min-w-0">
          <span className={cn(smallcaps, "flex flex-wrap items-center gap-2 fs-11 text-(--pf-muted)")}>{byline}{project.sample && <SampleTag className="tracking-wide" />}</span>
          <span className={cn(serif, "mt-2 block fs-[clamp(1.35rem,2.6cqi,2rem)] leading-tight font-bold group-hover:text-(--pf-accent)")}>{project.title}</span>
          {project.summary && <span className={cn("mt-2 block text-(--pf-muted)", read)}>{project.summary}</span>}
          <span className="mt-3 inline-flex items-center gap-1.5 fs-14 font-semibold italic">Read <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden /></span>
        </span>
        <ProjectCover project={project} ratio="4/3" className="hidden rounded-(--pf-radius) grayscale-[60%] transition group-hover:grayscale-0 @3xl:block" fallback={<span className={cn(serif, "fs-40 text-(--pf-accent) italic")}>“</span>} />
      </SiteLink>
    </li>
  )
}

function ArticleCard({ project }: { project: Project }) {
  return (
    <Reveal as="article" className="group border-t border-(--pf-text) pt-4">
      <SiteLink to={{ page: "project", slug: project.slug }} className="block">
        <ProjectCover project={project} ratio="3/2" className="rounded-(--pf-radius)" imgClassName="transition-transform duration-500 group-hover:scale-[1.03]" />
        <p className={cn(smallcaps, "mt-4 flex flex-wrap items-center gap-2 fs-11 text-(--pf-accent)")}>{project.category}{project.sample && <SampleTag />}</p>
        <h3 className={cn(serif, "mt-2 fs-24 leading-tight font-bold group-hover:text-(--pf-accent)")}>{project.title}</h3>
        {project.summary && <p className="mt-2 fs-15 text-(--pf-muted)">{project.summary}</p>}
        <p className="mt-3 fs-13 text-(--pf-muted) italic">{[project.client, project.year].filter(Boolean).join(", ")}</p>
      </SiteLink>
    </Reveal>
  )
}

function Index({ projects }: { projects: Project[] }) {
  const { portfolio } = useSite()
  const layout = portfolio.design.projectLayout
  if (layout === "grid" || layout === "masonry" || layout === "showcase") return <div className="grid gap-x-10 gap-y-12 @3xl:grid-cols-2 @5xl:grid-cols-3">{projects.map((p) => <ArticleCard key={p.id} project={p} />)}</div>
  return <ol className="border-t border-(--pf-text)">{projects.map((p, i) => <Entry key={p.id} project={p} index={i} />)}</ol>
}

function Projects({ variant }: SectionProps) {
  const h = useHeading("projects", { eyebrow: "Selected writing", title: "Recent pieces and projects" })
  const featured = useFeatured(variant === "home" ? 5 : undefined)
  return (
    <Section id="projects">
      <Head id="projects" {...h} />
      <div className="mt-8"><Index projects={featured} /></div>
      <SiteLink to={{ page: "work" }} className="mt-8 inline-flex items-center gap-1.5 font-semibold italic hover:text-(--pf-accent)">The full archive <ArrowRight className="size-4" aria-hidden /></SiteLink>
    </Section>
  )
}

function About({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("about", { eyebrow: "About the writer", title: "A little about me" })
  const paras = paragraphs(profile.bio || profile.intro)
  const pull = paras[1]?.split(/(?<=[.!?])\s/)[0]
  const shown = variant === "home" ? paras.slice(0, 2) : paras
  return (
    <Section id="about">
      <Head id="about" {...h} />
      <div className="mt-8 grid gap-10 @4xl:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
        <div className={cn("space-y-5 fs-18 leading-[1.75]", read)}>
          {shown.map((p, i) => <p key={i} className={i === 0 ? dropcap : undefined}>{p}</p>)}
          {variant === "home" && paras.length > 2 && <SiteLink to={{ page: "about" }} className="inline-flex items-center gap-1.5 fs-16 font-semibold italic hover:text-(--pf-accent)">Continue reading <ArrowRight className="size-4" aria-hidden /></SiteLink>}
        </div>
        <aside className="space-y-8">
          {variant === "page" && profile.photo && <MediaView media={profile.photo} ratio="4/5" className="rounded-(--pf-radius)" />}
          {pull && <blockquote className={cn(serif, "border-y border-(--pf-text) py-6 fs-[clamp(1.4rem,2.6cqi,1.9rem)] leading-snug text-(--pf-accent) italic")}>“{pull}”</blockquote>}
        </aside>
      </div>
    </Section>
  )
}

function Services({ variant }: SectionProps) {
  const { services } = useContent()
  const h = useHeading("services", { eyebrow: "Services & rates", title: "What I can write for you" })
  return (
    <Section id="services">
      <Head id="services" {...h} />
      <ul className="mt-8 grid gap-x-14 @4xl:grid-cols-2">
        {services.map((s) => (
          <li key={s.id} className="border-b border-(--pf-border) py-6">
            <div className="flex items-baseline gap-3">
              <h3 className={cn(serif, "fs-22 font-bold")}>{s.title}</h3>
              <span aria-hidden className="flex-1 border-b border-dotted border-(--pf-muted)" />
              {s.price && <span className="shrink-0 fs-15 font-semibold italic">{s.price}</span>}
            </div>
            <p className="mt-2 text-(--pf-muted)">{s.summary}</p>
            {variant === "page" && s.deliverables.length > 0 && <p className="mt-2 fs-14 italic">Includes: {s.deliverables.join("; ")}.</p>}
            <p className="mt-2 flex flex-wrap items-center gap-3 fs-13 text-(--pf-muted)">{s.turnaround}{s.sample && <SampleTag />}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Testimonials() {
  const { testimonials } = useContent()
  const h = useHeading("testimonials", { eyebrow: "Letters to the editor", title: "Kind words from clients" })
  return (
    <Section id="testimonials">
      <Head id="testimonials" {...h} center />
      <div className="mx-auto mt-10 max-w-3xl space-y-12 text-center">
        {testimonials.map((t) => (
          <Reveal as="article" key={t.id}>
            <figure>
              <blockquote className={cn(serif, "fs-[clamp(1.35rem,2.6cqi,1.9rem)] leading-snug italic")}>“{t.quote}”</blockquote>
              <figcaption className={cn(smallcaps, "mt-4 flex flex-wrap items-center justify-center gap-2 fs-11 text-(--pf-muted)")}>— {t.author}, {t.role}{t.sample && <SampleTag />}</figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
      <SampleNote show={testimonials.some((t) => t.sample)} className="mt-10 text-center" />
    </Section>
  )
}

function ExperienceSection() {
  const { experience } = useContent()
  const h = useHeading("experience", { eyebrow: "Curriculum", title: "Experience & education" })
  return (
    <Section id="experience">
      <Head id="experience" {...h} />
      <ul className="mt-8 grid gap-x-14 @4xl:grid-cols-2">
        {experience.map((e) => (
          <li key={e.id} className="border-b border-(--pf-border) py-5">
            <p className="fs-13 text-(--pf-muted) italic">{e.period}</p>
            <h3 className={cn(serif, "mt-1 fs-20 font-bold")}>{e.title}</h3>
            <p className="flex flex-wrap items-center gap-2 text-(--pf-muted)">{e.org}{e.sample && <SampleTag />}</p>
            {e.summary && <p className="mt-1.5 fs-15">{e.summary}</p>}
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Skills() {
  const { skills } = useContent()
  const h = useHeading("skills", { eyebrow: "Specialities", title: "What I write, edit and translate" })
  return (
    <Section id="skills">
      <Head id="skills" {...h} />
      <div className="mt-8 grid gap-10 @3xl:grid-cols-3">
        {skills.filter((g) => g.items.length).map((g) => (
          <div key={g.id}>
            <h3 className={cn(smallcaps, "border-b border-(--pf-text) pb-2")}>{g.name}</h3>
            <ul className="divide-y divide-(--pf-border)">{g.items.map((x) => <li key={x} className={cn(serif, "py-2.5 fs-17")}>{x}</li>)}</ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Process() {
  const { process } = useContent()
  const h = useHeading("process", { eyebrow: "How we'll work", title: "From conversation to final proof" })
  return (
    <Section id="process">
      <Head id="process" {...h} />
      <ol className="mt-10 grid gap-10 @3xl:grid-cols-2 @5xl:grid-cols-4">
        {process.map((s, i) => (
          <li key={s.id}>
            <span className={cn(serif, "fs-40 leading-none text-(--pf-accent) italic")}>{roman[i] ?? i + 1}.</span>
            <h3 className={cn(serif, "mt-3 fs-21 font-bold")}>{s.title}</h3>
            <p className="mt-1.5 fs-15 text-(--pf-muted)">{s.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Stats() {
  const { stats } = useContent()
  return (
    <Section id="stats" className="py-10">
      <h2 id="h-stats" className="sr-only">In figures</h2>
      <dl className="grid gap-6 border-y-4 border-double border-(--pf-text) py-8 text-center @3xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.id}>
            <dd className={cn(serif, "fs-[clamp(2.25rem,4.4cqi,3.5rem)] leading-none font-bold")}>{s.value}</dd>
            <dt className="mt-2 flex flex-wrap items-center justify-center gap-2 text-(--pf-muted) italic">{s.label}{s.sample && <SampleTag />}</dt>
          </div>
        ))}
      </dl>
    </Section>
  )
}

function FaqSection() {
  const h = useHeading("faq", { eyebrow: "Questions", title: "Frequently asked" })
  return (
    <Section id="faq">
      <Head id="faq" {...h} />
      <FaqList className={cn("mt-6", read)} itemClassName="border-b border-(--pf-border) py-5" questionClassName={cn(serif, "fs-20 font-bold italic")} />
    </Section>
  )
}

function Contact({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("contact", { eyebrow: "Correspondence", title: "Have something that needs saying well?", intro: "Tell me about the project, the audience and the deadline. I reply to every message personally." })
  const input = "w-full border-0 border-b border-(--pf-text) bg-transparent px-0 py-2.5 fs-17 outline-none focus:border-(--pf-accent)"
  return (
    <Section id="contact" className={variant === "home" ? "bg-(--pf-surface)" : ""}>
      <div className="mx-auto max-w-3xl text-center">
        <p className={cn(smallcaps, "text-(--pf-accent)")}><Editable path={headingPath("contact", "eyebrow")} value={h.eyebrow} /></p>
        <h2 id="h-contact" className={cn(serif, "mt-3 fs-[clamp(2rem,4.6cqi,3.5rem)] leading-[1.06] font-bold text-balance")}><Editable path={headingPath("contact", "title")} value={h.title} /></h2>
        {h.intro && <p className="mx-auto mt-4 max-w-xl text-(--pf-muted) italic"><Editable path={headingPath("contact", "intro")} value={h.intro} multiline /></p>}
        {profile.email && <a href={`mailto:${profile.email}`} className={cn(serif, "mt-6 inline-block fs-24 italic underline decoration-(--pf-accent) underline-offset-[6px] hover:text-(--pf-accent)")}>{profile.email}</a>}
      </div>
      <div className="mx-auto mt-12 max-w-2xl text-left">
        <ContactForm classes={{ label: cn(smallcaps, "fs-11 text-(--pf-muted)"), input, button: solid }} />
      </div>
    </Section>
  )
}

const pageCopy: Record<Exclude<PageId, "home">, [string, string]> = {
  work: ["The archive", "Writing & projects"],
  about: ["Profile", "About the writer"],
  services: ["Rates", "Services"],
  contact: ["", ""],
}

function PageHeader({ page }: { page: Exclude<PageId, "home"> }) {
  if (page === "contact") return null
  const [kicker, title] = pageCopy[page]
  return (
    <header className={cn(wrap, "pt-12 text-center")}>
      <p className={cn(smallcaps, "text-(--pf-accent)")}>{kicker}</p>
      <h1 className={cn(serif, "mt-3 fs-[clamp(2.5rem,6cqi,4.75rem)] leading-none font-bold tracking-[-0.02em]")}>{title}</h1>
    </header>
  )
}

function WorkIndex() {
  const { projects } = useContent()
  const cats = categories(projects)
  const [filter, setFilter] = useState<string | null>(null)
  const list = filter ? projects.filter((p) => p.category === filter) : projects
  return (
    <section className={cn(wrap, "py-10")}>
      {cats.length > 1 && (
        <div role="group" aria-label="Filter by type" className={cn(smallcaps, "mb-8 flex flex-wrap justify-center gap-x-6 gap-y-2 fs-11")}>
          {[null, ...cats].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className="pb-1 text-(--pf-muted) hover:text-(--pf-text) aria-pressed:border-b aria-pressed:border-(--pf-accent) aria-pressed:text-(--pf-text)">{c ?? "Everything"}</button>
          ))}
        </div>
      )}
      <Index projects={list} />
    </section>
  )
}

function ProjectDetail({ project }: { project: Project }) {
  const { projects, profile } = useContent()
  const { next } = neighbours(projects, project.slug)
  const sections: [string, string][] = ([["The brief", project.challenge], ["The approach", project.approach], ["The result", project.outcome]] as [string, string][]).filter(([, v]) => v)
  const pull = project.outcome.split(/(?<=[.!?])\s/)[0]
  return (
    <article className={cn(wrap, "py-12")}>
      <SiteLink to={{ page: "work" }} className={cn(smallcaps, "inline-flex items-center gap-2 fs-11 text-(--pf-muted) hover:text-(--pf-text)")}><ArrowLeft className="size-3.5" aria-hidden /> The archive</SiteLink>
      <header className="mx-auto mt-8 max-w-3xl text-center">
        <p className={cn(smallcaps, "flex flex-wrap items-center justify-center gap-2 text-(--pf-accent)")}>{project.category}{project.sample && <SampleTag />}</p>
        <h1 className={cn(serif, "mt-4 fs-[clamp(2.25rem,5.6cqi,4.25rem)] leading-[1.04] font-bold tracking-[-0.02em] text-balance")}>{project.title}</h1>
        {project.summary && <p className={cn(serif, "mt-5 fs-[clamp(1.15rem,2cqi,1.4rem)] leading-snug text-(--pf-muted) italic")}>{project.summary}</p>}
        <p className={cn(smallcaps, "mt-6 fs-11")}>By {profile.name}{project.client && <> · For {project.client}</>}{project.year && <> · {project.year}</>}</p>
      </header>
      {project.cover && (
        <figure className="mx-auto mt-10 max-w-4xl">
          <MediaView media={project.cover} ratio={project.cover.kind === "image" ? "16/9" : undefined} className="rounded-(--pf-radius)" eager />
          <figcaption className="mt-2 fs-13 text-(--pf-muted) italic">{project.cover.caption || project.cover.alt}</figcaption>
        </figure>
      )}
      <div className="mx-auto mt-12 max-w-[66ch] space-y-10 fs-18 leading-[1.8]">
        {sections.map(([k, v], i) => (
          <section key={k}>
            <h2 className={cn(smallcaps, "text-(--pf-accent)")}>{k}</h2>
            <div className="mt-3 space-y-5">{paragraphs(v).map((p, j) => <p key={j} className={i === 0 && j === 0 ? dropcap : undefined}>{p}</p>)}</div>
            {k === "The approach" && pull && <blockquote className={cn(serif, "my-10 border-y border-(--pf-text) py-6 text-center fs-[clamp(1.4rem,3cqi,2rem)] leading-snug text-(--pf-accent) italic")}>“{pull}”</blockquote>}
          </section>
        ))}
        {project.highlights.length > 0 && (
          <section>
            <h2 className={cn(smallcaps, "text-(--pf-accent)")}>At a glance</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-(--pf-accent)">{project.highlights.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        )}
        {project.gallery.length > 0 && <div className="space-y-6">{project.gallery.map((m, i) => <MediaView key={i} media={m} className="rounded-(--pf-radius)" />)}</div>}
        {project.links.length > 0 && <div className="flex flex-wrap gap-3">{project.links.map((l) => <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className={solid}>{l.label} <ArrowUpRight className="size-4" aria-hidden /></a>)}</div>}
      </div>
      {next && next.id !== project.id && (
        <SiteLink to={{ page: "project", slug: next.slug }} className="group mx-auto mt-20 block max-w-3xl border-t-4 border-double border-(--pf-text) pt-6 text-center">
          <span className={cn(smallcaps, "fs-11 text-(--pf-muted)")}>Next in the archive</span>
          <span className={cn(serif, "mt-2 block fs-[clamp(1.6rem,3.6cqi,2.5rem)] font-bold group-hover:text-(--pf-accent)")}>{next.title}</span>
        </SiteLink>
      )}
    </article>
  )
}

export const wordfolio: TemplateDefinition = {
  kit: { Section, Head: Head, primary: solid, secondary: cn(btn, "border border-(--pf-text) hover:bg-(--pf-text) hover:text-(--pf-bg)"), card: "border-t border-(--pf-text) pt-4" },
  Shell,
  Hero,
  PageHeader,
  WorkIndex,
  ProjectDetail,
  sections: {
    about: About,
    stats: Stats,
    skills: Skills,
    services: Services,
    projects: Projects,
    experience: ExperienceSection,
    process: Process,
    testimonials: Testimonials,
    faq: FaqSection,
    contact: Contact,
  },
}
