"use client"

import { useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu, Play, X } from "lucide-react"
import { CurrentYear } from "@/components/marketing/current-year"
import type { Media, PageId, Project } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { AvailabilityDot, ContactForm, FaqList, Lightbox, Reveal, SampleNote, SampleTag, SocialLinks, useScrollLock } from "../site/bits"
import { SiteLink, useSite } from "../site/context"
import { Editable, headingPath } from "../site/editable"
import { MediaView, ProjectCover } from "../site/media"
import { categories, neighbours, paragraphs, useContent, useFeatured, useHeading, useNav } from "../site/use-content"
import type { SectionProps, TemplateDefinition } from "./types"

// MotionFrame: cinematic and media-first. Full-height hero (ambient video when
// supplied), letterboxed frames, credits-style lists and inline players.
// Nothing assumes video: stills, audio and embeds all render properly.

const wrap = "mx-auto w-full max-w-[1480px] px-5 @2xl:px-10"
const caps = "fs-11 font-medium tracking-[0.28em] uppercase"
const tc = "pf-mono fs-11 tracking-widest text-(--pf-muted)"
const btn = "inline-flex h-12 items-center gap-3 rounded-(--pf-radius-btn) px-6 fs-14 font-medium tracking-wide transition-colors"
const accentBtn = cn(btn, "bg-(--pf-accent) text-(--pf-on-accent) hover:opacity-90")
const outline = cn(btn, "border border-(--pf-text)/30 hover:border-(--pf-text)")

const playable = (m: Media | null | undefined): m is Media => !!m && (m.kind === "video" || m.kind === "embed")

/** Timecode-style index ("00:02:00"), purely typographic. */
const timecode = (i: number) => `00:${String(i + 1).padStart(2, "0")}:00`

function Shell({ children }: { children: ReactNode }) {
  const { portfolio, route } = useSite()
  const { profile } = portfolio.content
  const nav = useNav()
  const [open, setOpen] = useState(false)
  useScrollLock(open)
  const overlay = route.page === "home"
  return (
    <>
      {portfolio.design.backgroundDetail && <div aria-hidden className="pointer-events-none fixed inset-0 z-40 pf-grain opacity-[0.06] mix-blend-overlay" />}
      <header className={cn("z-30 w-full", overlay ? "absolute top-0 text-white" : "relative border-b border-(--pf-border)")}>
        <div className={cn(wrap, "flex h-20 items-center justify-between gap-6")}>
          <SiteLink to={{ page: "home" }} className={cn(caps, "min-w-0 truncate fs-13 font-semibold tracking-[0.32em]")}>{profile.name || "Your name"}</SiteLink>
          <nav aria-label="Main" className="hidden items-center gap-9 @4xl:flex">
            {nav.map((item) => (
              <SiteLink key={item.page} to={{ page: item.page }} aria-current={route.page === item.page ? "page" : undefined}
                className={cn(caps, "opacity-75 transition-opacity hover:opacity-100 aria-[current=page]:opacity-100 aria-[current=page]:text-(--pf-accent)")}>
                {item.label}
              </SiteLink>
            ))}
          </nav>
          <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-label="Open menu" className="grid size-10 place-items-center @4xl:hidden"><Menu className="size-6" aria-hidden /></button>
        </div>
      </header>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-(--pf-bg)">
          <div className={cn(wrap, "flex h-20 items-center justify-between")}>
            <span className={caps}>{profile.name}</span>
            <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-10 place-items-center"><X className="size-6" aria-hidden /></button>
          </div>
          <nav aria-label="Mobile" className={cn(wrap, "flex flex-1 flex-col justify-center gap-2")}>
            {[{ page: "home" as const, label: "Home" }, ...nav].map((item, i) => (
              <SiteLink key={item.page} to={{ page: item.page }} onClick={() => setOpen(false)} className="flex items-baseline gap-4 pf-heading fs-48 font-light tracking-tight hover:text-(--pf-accent)">
                <span className={tc}>{timecode(i)}</span>{item.label}
              </SiteLink>
            ))}
          </nav>
        </div>
      )}
      <main>{children}</main>
      <footer className="mt-24 border-t border-(--pf-border)">
        <div className={cn(wrap, "flex flex-col gap-6 py-10 @3xl:flex-row @3xl:items-center @3xl:justify-between")}>
          <p className={tc}>© <CurrentYear /> {profile.name} · {profile.location}</p>
          <SocialLinks className={cn(caps, "gap-x-8")} arrow={false} />
        </div>
      </footer>
    </>
  )
}

function Head({ id, eyebrow, title, intro, action }: { id: string; eyebrow: string; title: string; intro?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-3xl">
        {eyebrow && <p className={cn(caps, "flex items-center gap-3 text-(--pf-accent)")}><span className="h-px w-8 bg-current" aria-hidden /><Editable path={headingPath(id, "eyebrow")} value={eyebrow} /></p>}
        <h2 id={`h-${id}`} className="mt-5 pf-heading fs-[clamp(2.25rem,5cqi,4.25rem)] leading-[1.02] font-light tracking-[-0.02em] text-balance"><Editable path={headingPath(id, "title")} value={title} /></h2>
        {intro && <p className="mt-4 max-w-[54ch] text-(--pf-muted)"><Editable path={headingPath(id, "intro")} value={intro} multiline /></p>}
      </div>
      {action}
    </div>
  )
}

function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className={cn("scroll-mt-6 py-20 @4xl:py-28", className)}>
      <div className={wrap}>{children}</div>
    </section>
  )
}

function Hero() {
  const { profile, projects } = useContent()
  const reel = [profile.heroMedia, ...projects.flatMap((p) => [p.cover, ...p.gallery])].filter(playable)
  const [playing, setPlaying] = useState<number | null>(null)
  const media = profile.heroMedia ?? projects.find((p) => p.cover)?.cover ?? null
  return (
    <section className="relative flex min-h-[max(600px,var(--pf-vh))] items-end overflow-hidden bg-black text-white">
      {media && (media.kind === "video" ? <MediaView media={media} ambient ratio="none" className="absolute inset-0" /> : media.kind === "image" ? <MediaView media={media} ratio="none" className="absolute inset-0" imgClassName="scale-105" eager /> : null)}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.85),rgb(0_0_0/0.15)_55%,rgb(0_0_0/0.45))]" />
      <div className={cn(wrap, "relative pt-32 pb-12 @4xl:pb-16")}>
        <Reveal>
          <p className={cn(caps, "flex items-center gap-3 text-white/70")}><span className="size-1.5 rounded-full bg-(--pf-accent)" aria-hidden /><Editable path="profile.name" value={profile.name} placeholder="Your name" /></p>
          <h1 className="mt-6 max-w-5xl pf-heading fs-[clamp(2.75rem,8cqi,7.5rem)] leading-[0.95] font-light tracking-[-0.035em] text-balance">
            <Editable path="profile.headline" value={profile.headline} placeholder="Your professional headline" />
          </h1>
          {profile.intro && <p className="mt-6 max-w-[52ch] fs-18 text-white/75"><Editable path="profile.intro" value={profile.intro} multiline /></p>}
        </Reveal>
        <Reveal delay={0.15} className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-white/20 pt-6">
          <div className="flex flex-wrap gap-3">
            {reel.length > 0 && (
              <button type="button" onClick={() => setPlaying(0)} className={accentBtn}>
                <span className="grid size-7 place-items-center rounded-full bg-black/15"><Play className="ml-0.5 size-3.5 fill-current" aria-hidden /></span> Play reel
              </button>
            )}
            <SiteLink to={{ page: "work" }} className={cn(btn, "border border-white/30 hover:border-white", reel.length === 0 && "bg-(--pf-accent) text-(--pf-on-accent) border-transparent")}><Editable path="profile.secondaryCta" value={profile.secondaryCta} placeholder="Watch the work" /> <ArrowRight className="size-4" aria-hidden /></SiteLink>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <AvailabilityDot className="pf-mono fs-12 text-white/70" />
            <span className="pf-mono fs-11 tracking-widest text-white/50" aria-hidden>REC ● {profile.location?.split("·")[0]?.trim()}</span>
          </div>
        </Reveal>
      </div>
      <Lightbox items={reel} index={playing} onClose={() => setPlaying(null)} onIndex={setPlaying} />
    </section>
  )
}

function Frame({ project, index, size = "wide" }: { project: Project; index: number; size?: "wide" | "card" }) {
  return (
    <Reveal as="article" className="group">
      <SiteLink to={{ page: "project", slug: project.slug }} className="block">
        <div className="relative overflow-hidden rounded-(--pf-radius) bg-black">
          <ProjectCover project={project} ratio={size === "wide" ? "21/9" : "16/9"} className={cn(size === "wide" && "@max-3xl:aspect-video!")} imgClassName="opacity-90 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100" />
          <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="grid size-16 place-items-center rounded-full border border-white/60 bg-black/30 text-white backdrop-blur-sm"><ArrowUpRight className="size-6" aria-hidden /></span>
          </span>
        </div>
        <div className={cn("mt-4 grid gap-2", size === "wide" && "@3xl:grid-cols-[120px_minmax(0,1fr)_auto] @3xl:items-baseline")}>
          <span className={tc}>{timecode(index)}</span>
          <h3 className="flex flex-wrap items-center gap-3 pf-heading fs-[clamp(1.4rem,2.4cqi,2rem)] font-light tracking-tight group-hover:text-(--pf-accent)">{project.title}{project.sample && <SampleTag />}</h3>
          <span className={cn(caps, "text-(--pf-muted)")}>{[project.category, project.year].filter(Boolean).join(" · ")}</span>
        </div>
      </SiteLink>
    </Reveal>
  )
}

function Reel({ projects }: { projects: Project[] }) {
  const { portfolio } = useSite()
  const layout = portfolio.design.projectLayout
  if (layout === "grid") return <div className="grid gap-x-8 gap-y-14 @3xl:grid-cols-2">{projects.map((p, i) => <Frame key={p.id} project={p} index={i} size="card" />)}</div>
  if (layout === "list") {
    return (
      <ol className="divide-y divide-(--pf-border) border-y border-(--pf-border)">
        {projects.map((p, i) => (
          <li key={p.id}>
            <SiteLink to={{ page: "project", slug: p.slug }} className="group grid items-center gap-5 py-6 @3xl:grid-cols-[120px_220px_minmax(0,1fr)_auto]">
              <span className={tc}>{timecode(i)}</span>
              <ProjectCover project={p} ratio="16/9" className="rounded-(--pf-radius)" imgClassName="transition-transform duration-500 group-hover:scale-105" />
              <span className="pf-heading fs-24 font-light group-hover:text-(--pf-accent)">{p.title}</span>
              <span className={cn(caps, "text-(--pf-muted)")}>{p.category}</span>
            </SiteLink>
          </li>
        ))}
      </ol>
    )
  }
  const [first, ...rest] = projects
  return (
    <div className="space-y-16">
      {first && <Frame project={first} index={0} />}
      {rest.length > 0 && (
        <div className="-mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 [scrollbar-width:thin] @2xl:-mx-10 @2xl:px-10">
          {rest.map((p, i) => (
            <div key={p.id} className="w-[min(85%,520px)] shrink-0 snap-start"><Frame project={p} index={i + 1} size="card" /></div>
          ))}
        </div>
      )}
    </div>
  )
}

function Projects({ variant }: SectionProps) {
  const h = useHeading("projects", { eyebrow: "Selected work", title: "Stories cut with rhythm and restraint." })
  const featured = useFeatured(variant === "home" ? 5 : undefined)
  return (
    <Section id="projects">
      <Head id="projects" {...h} action={<SiteLink to={{ page: "work" }} className={outline}>All projects <ArrowRight className="size-4" aria-hidden /></SiteLink>} />
      <div className="mt-14"><Reel projects={featured} /></div>
    </Section>
  )
}

function Services({ variant }: SectionProps) {
  const { services } = useContent()
  const h = useHeading("services", { eyebrow: "Services", title: "What I can take off your timeline." })
  return (
    <Section id="services" className="bg-(--pf-surface)">
      <Head id="services" {...h} />
      <div className="mt-14 grid gap-px overflow-hidden rounded-(--pf-radius) bg-(--pf-border) @3xl:grid-cols-2">
        {services.map((s, i) => (
          <article key={s.id} className="flex flex-col bg-(--pf-surface) p-8 transition-colors hover:bg-(--pf-bg)">
            <div className="flex items-center justify-between gap-3"><span className={tc}>{timecode(i)}</span>{s.sample && <SampleTag />}</div>
            <h3 className="mt-8 pf-heading fs-28 font-light tracking-tight">{s.title}</h3>
            <p className="mt-3 text-(--pf-muted)">{s.summary}</p>
            {variant === "page" && s.deliverables.length > 0 && <ul className="mt-5 space-y-1.5 fs-15">{s.deliverables.map((d) => <li key={d} className="flex gap-3"><span className="mt-2.5 h-px w-3 shrink-0 bg-(--pf-accent)" aria-hidden />{d}</li>)}</ul>}
            {(s.price || s.turnaround) && <p className={cn(caps, "mt-auto pt-8 text-(--pf-accent)")}>{[s.price, s.turnaround].filter(Boolean).join("  ·  ")}</p>}
          </article>
        ))}
      </div>
    </Section>
  )
}

function About({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("about", { eyebrow: "About", title: "Behind the edit." })
  const paras = paragraphs(profile.bio || profile.intro)
  return (
    <Section id="about">
      <div className="grid items-center gap-12 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @4xl:gap-20">
        {profile.photo && (
          <Reveal className="relative">
            <MediaView media={profile.photo} ratio="4/5" className="rounded-(--pf-radius)" />
            <span className={cn(tc, "absolute bottom-4 left-4 rounded-full bg-black/60 px-3 py-1 text-white/80")}>{profile.name}</span>
          </Reveal>
        )}
        <div>
          <Head id="about" eyebrow={h.eyebrow} title={h.title} />
          <div className="mt-6 space-y-5 fs-18 leading-relaxed text-(--pf-muted)">{(variant === "home" ? paras.slice(0, 2) : paras).map((p, i) => <p key={i} className={i === 0 ? "text-(--pf-text)" : undefined}>{p}</p>)}</div>
          {profile.trust.length > 0 && <ul className="mt-8 grid gap-3 border-t border-(--pf-border) pt-6">{profile.trust.map((t) => <li key={t} className={cn(caps, "text-(--pf-muted)")}>{t}</li>)}</ul>}
          {variant === "home" && <SiteLink to={{ page: "about" }} className={cn(outline, "mt-8")}>Full story <ArrowRight className="size-4" aria-hidden /></SiteLink>}
        </div>
      </div>
    </Section>
  )
}

/** Film-credits layout: centred group names over large item lists. */
function Skills() {
  const { skills } = useContent()
  const h = useHeading("skills", { eyebrow: "Credits", title: "Craft & tools" })
  return (
    <Section id="skills">
      <h2 id="h-skills" className="sr-only">{h.title}</h2>
      <div className="mx-auto max-w-4xl space-y-14 text-center">
        <p className={cn(caps, "text-(--pf-accent)")}><Editable path={headingPath("skills", "eyebrow")} value={h.eyebrow} /></p>
        {skills.filter((g) => g.items.length).map((g) => (
          <div key={g.id}>
            <h3 className={cn(caps, "text-(--pf-muted)")}>{g.name}</h3>
            <p className="mt-4 pf-heading fs-[clamp(1.4rem,3cqi,2.4rem)] leading-snug font-light">{g.items.join("  ·  ")}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Stats() {
  const { stats } = useContent()
  return (
    <Section id="stats" className="py-14">
      <h2 id="h-stats" className="sr-only">Highlights</h2>
      <dl className="grid gap-8 border-y border-(--pf-border) py-10 @3xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.id} className="text-center">
            <dd className="pf-heading fs-[clamp(2.5rem,5cqi,4.5rem)] leading-none font-extralight">{s.value}</dd>
            <dt className={cn(caps, "mt-3 text-(--pf-muted)")}>{s.label}</dt>
            {s.sample && <SampleTag className="mt-3" />}
          </div>
        ))}
      </dl>
    </Section>
  )
}

function ExperienceSection() {
  const { experience } = useContent()
  const h = useHeading("experience", { eyebrow: "Filmography", title: "Where I've worked." })
  return (
    <Section id="experience">
      <Head id="experience" {...h} />
      <ul className="mt-12 divide-y divide-(--pf-border) border-y border-(--pf-border)">
        {experience.map((e) => (
          <li key={e.id} className="grid gap-2 py-6 @3xl:grid-cols-[180px_minmax(0,1fr)_minmax(0,1fr)]">
            <span className={tc}>{e.period}</span>
            <span className="pf-heading fs-20 font-light">{e.title}</span>
            <span className="flex flex-wrap items-center gap-2 text-(--pf-muted)">{e.org}{e.sample && <SampleTag />}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Process() {
  const { process } = useContent()
  const h = useHeading("process", { eyebrow: "Process", title: "From rushes to release." })
  return (
    <Section id="process">
      <Head id="process" {...h} />
      <ol className="mt-14 grid gap-px bg-(--pf-border) @3xl:grid-cols-2 @6xl:grid-cols-4">
        {process.map((s, i) => (
          <li key={s.id} className="bg-(--pf-bg) p-7">
            <span className={tc}>SCENE {String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-6 pf-heading fs-24 font-light">{s.title}</h3>
            <p className="mt-2 fs-15 text-(--pf-muted)">{s.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Testimonials() {
  const { testimonials } = useContent()
  const h = useHeading("testimonials", { eyebrow: "Reviews", title: "In their words." })
  return (
    <Section id="testimonials">
      <Head id="testimonials" {...h} />
      <div className="mt-14 grid gap-10 @4xl:grid-cols-3">
        {testimonials.map((t) => (
          <Reveal as="article" key={t.id}>
            <figure className="border-l border-(--pf-accent) pl-6">
              <blockquote className="pf-heading fs-21 leading-snug font-light">“{t.quote}”</blockquote>
              <figcaption className={cn(caps, "mt-6 flex flex-wrap items-center gap-3 text-(--pf-muted)")}>{t.author} · {t.role}{t.sample && <SampleTag />}</figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
      <SampleNote show={testimonials.some((t) => t.sample)} className="mt-10" />
    </Section>
  )
}

function FaqSection() {
  const h = useHeading("faq", { eyebrow: "FAQ", title: "Before we start." })
  return (
    <Section id="faq">
      <Head id="faq" {...h} />
      <FaqList className="mt-10 max-w-4xl" itemClassName="border-t border-(--pf-border) py-6 last:border-b" questionClassName="pf-heading fs-21 font-light" />
    </Section>
  )
}

function Contact({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("contact", { eyebrow: "Contact", title: "Got footage? Let's roll." })
  const input = "w-full rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-surface) px-4 py-3 fs-15 outline-none focus:border-(--pf-accent)"
  return (
    <Section id="contact" className={variant === "home" ? "border-t border-(--pf-border)" : ""}>
      <div className="grid gap-14 @5xl:grid-cols-2">
        <div>
          <p className={cn(caps, "flex items-center gap-3 text-(--pf-accent)")}><span className="h-px w-8 bg-current" aria-hidden /><Editable path={headingPath("contact", "eyebrow")} value={h.eyebrow} /></p>
          <h2 id="h-contact" className="mt-6 pf-heading fs-[clamp(3rem,7.5cqi,7rem)] leading-[0.92] font-light tracking-[-0.04em]"><Editable path={headingPath("contact", "title")} value={h.title} /></h2>
          {profile.email && <a href={`mailto:${profile.email}`} className="mt-10 inline-block pf-heading fs-24 font-light underline decoration-(--pf-accent) underline-offset-8 hover:text-(--pf-accent)">{profile.email}</a>}
          <AvailabilityDot className="mt-6 flex pf-mono fs-12 text-(--pf-muted)" />
        </div>
        <ContactForm classes={{ label: cn(caps, "text-(--pf-muted)"), input, button: accentBtn }} />
      </div>
    </Section>
  )
}

const pageCopy: Record<Exclude<PageId, "home">, string> = { work: "Work", about: "About", services: "Services", contact: "" }

function PageHeader({ page }: { page: Exclude<PageId, "home"> }) {
  if (page === "contact") return null
  return (
    <header className={cn(wrap, "pt-16 pb-4 @4xl:pt-24")}>
      <p className={tc}>{page.toUpperCase()} / {timecode(0)}</p>
      <h1 className="mt-4 pf-heading fs-[clamp(3.5rem,11cqi,9.5rem)] leading-[0.9] font-extralight tracking-[-0.05em]">{pageCopy[page]}</h1>
    </header>
  )
}

function WorkIndex() {
  const { projects } = useContent()
  const cats = categories(projects)
  const [filter, setFilter] = useState<string | null>(null)
  const list = filter ? projects.filter((p) => p.category === filter) : projects
  return (
    <section className={cn(wrap, "py-12")}>
      {cats.length > 1 && (
        <div role="group" aria-label="Filter by category" className="mb-12 flex flex-wrap gap-6 border-b border-(--pf-border) pb-4">
          {[null, ...cats].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className={cn(caps, "pb-1 text-(--pf-muted) transition-colors hover:text-(--pf-text) aria-pressed:text-(--pf-accent)")}>{c ?? "All"}</button>
          ))}
        </div>
      )}
      <Reel projects={list} />
    </section>
  )
}

function ProjectDetail({ project }: { project: Project }) {
  const { projects } = useContent()
  const { next } = neighbours(projects, project.slug)
  const facts = ([["Client", project.client], ["Role", project.role], ["Year", project.year], ["Format", project.category]] as [string, string][]).filter(([, v]) => v)
  const story: [string, string][] = ([["Brief", project.challenge], ["Approach", project.approach], ["Result", project.outcome]] as [string, string][]).filter(([, v]) => v)
  return (
    <article>
      <div className="bg-black">
        <div className={cn(wrap, "py-6 @4xl:py-10")}>
          {project.cover ? <MediaView media={project.cover} ratio={project.cover.kind === "image" ? "21/9" : "16/9"} className="rounded-(--pf-radius) @max-3xl:aspect-video!" eager /> : <ProjectCover project={project} ratio="21/9" />}
        </div>
      </div>
      <header className={cn(wrap, "pt-12")}>
        <SiteLink to={{ page: "work" }} className={cn(caps, "inline-flex items-center gap-2 text-(--pf-muted) hover:text-(--pf-text)")}><ArrowLeft className="size-4" aria-hidden /> All work</SiteLink>
        <h1 className="mt-6 max-w-5xl pf-heading fs-[clamp(2.75rem,7cqi,6rem)] leading-[0.95] font-light tracking-[-0.035em] text-balance">{project.title}</h1>
        {project.sample && <p className="mt-4"><SampleTag /></p>}
        <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-(--pf-border) py-6 @3xl:grid-cols-4">
          {facts.map(([k, v]) => <div key={k}><dt className={cn(caps, "text-(--pf-muted)")}>{k}</dt><dd className="mt-2 fs-16">{v}</dd></div>)}
        </dl>
      </header>
      <div className={cn(wrap, "mt-14 grid gap-12 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
        <p className="pf-heading fs-[clamp(1.4rem,2.6cqi,2rem)] leading-snug font-light">{project.summary}</p>
        <div className="space-y-10">
          {story.map(([k, v]) => (
            <section key={k}>
              <h2 className={cn(caps, "text-(--pf-accent)")}>{k}</h2>
              <div className="mt-3 space-y-4 fs-17 text-(--pf-muted)">{paragraphs(v).map((p, i) => <p key={i}>{p}</p>)}</div>
            </section>
          ))}
          {project.highlights.length > 0 && (
            <section>
              <h2 className={cn(caps, "text-(--pf-accent)")}>Deliverables</h2>
              <ul className="mt-3 divide-y divide-(--pf-border) border-y border-(--pf-border)">{project.highlights.map((x, i) => <li key={x} className="flex gap-6 py-3"><span className={tc}>{timecode(i)}</span>{x}</li>)}</ul>
            </section>
          )}
          {project.links.length > 0 && <div className="flex flex-wrap gap-3">{project.links.map((l) => <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className={outline}>{l.label} <ArrowUpRight className="size-4" aria-hidden /></a>)}</div>}
        </div>
      </div>
      {project.gallery.length > 0 && (
        <div className={cn(wrap, "mt-16 grid gap-6 @3xl:grid-cols-2")}>
          {project.gallery.map((m, i) => (
            <figure key={i} className={cn((m.kind === "audio" || m.kind === "document") && "@3xl:col-span-2")}>
              <MediaView media={m} ratio={m.kind === "image" ? "16/9" : undefined} className="rounded-(--pf-radius)" />
              {m.caption && <figcaption className={cn(tc, "mt-2")}>{m.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      {next && next.id !== project.id && (
        <SiteLink to={{ page: "project", slug: next.slug }} className="group relative mt-24 block overflow-hidden bg-black text-white">
          <ProjectCover project={next} ratio="21/9" className="opacity-40 transition-opacity duration-500 group-hover:opacity-60 @max-3xl:aspect-video!" />
          <span className={cn(wrap, "absolute inset-x-0 bottom-0 pb-8")}>
            <span className={cn(caps, "text-white/70")}>Next</span>
            <span className="mt-2 flex items-center gap-4 pf-heading fs-[clamp(2rem,5cqi,4.5rem)] font-light">{next.title} <ArrowRight className="size-8 transition-transform group-hover:translate-x-2" aria-hidden /></span>
          </span>
        </SiteLink>
      )}
    </article>
  )
}

export const motionframe: TemplateDefinition = {
  kit: { Section, Head: Head, primary: accentBtn, secondary: outline, card: "rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-surface)" },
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
