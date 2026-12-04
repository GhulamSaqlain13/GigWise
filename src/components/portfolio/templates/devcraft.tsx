"use client"

import { useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Menu, X } from "lucide-react"
import { CurrentYear } from "@/components/marketing/current-year"
import type { PageId, Project } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { AvailabilityDot, ContactForm, FaqList, Reveal, SampleNote, SampleTag, SocialLinks } from "../site/bits"
import { SiteLink, useBlockIndex, useSite } from "../site/context"
import { Editable, headingPath } from "../site/editable"
import { MediaView, ProjectCover } from "../site/media"
import { categories, neighbours, paragraphs, useContent, useFeatured, useHeading, useNav } from "../site/use-content"
import type { SectionProps, TemplateDefinition } from "./types"

// DevCraft: structured technical editorial. Mono index numbers, a spec-sheet
// hero, label/content split sections and an index-style project list.

const wrap = "mx-auto w-full max-w-[1240px] px-5 @2xl:px-8 @5xl:px-12"
const btn = "inline-flex h-11 items-center gap-2 rounded-(--pf-radius-btn) px-5 fs-15 font-medium transition-[opacity,background-color,color]"
const primary = cn(btn, "bg-(--pf-accent) text-(--pf-on-accent) hover:opacity-90")
const ghost = cn(btn, "border border-(--pf-border) hover:border-(--pf-text)")
const mono = "pf-mono fs-12 tracking-wide text-(--pf-muted) uppercase"

function Shell({ children }: { children: ReactNode }) {
  const { portfolio, route } = useSite()
  const { profile } = portfolio.content
  const nav = useNav()
  const [open, setOpen] = useState(false)
  return (
    <>
      {portfolio.design.backgroundDetail && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(900px,var(--pf-vh))] [background-image:linear-gradient(var(--pf-border)_1px,transparent_1px),linear-gradient(90deg,var(--pf-border)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-60"
        />
      )}
      <header className="sticky top-0 z-30 border-b border-(--pf-border) bg-(--pf-bg)/85 backdrop-blur-md">
        <div className={cn(wrap, "flex h-16 items-center justify-between gap-6")}>
          <SiteLink to={{ page: "home" }} className="flex min-w-0 items-center gap-2.5 pf-heading fs-17 font-semibold tracking-tight">
            <span className="grid size-7 shrink-0 place-items-center rounded-[6px] bg-(--pf-text) pf-mono fs-11 text-(--pf-bg)">{(profile.name || "·").charAt(0)}</span>
            <span className="truncate">{profile.name || "Your name"}</span>
          </SiteLink>
          <nav aria-label="Main" className="hidden items-center gap-7 @4xl:flex">
            {nav.map((item, i) => (
              <SiteLink
                key={item.page}
                to={{ page: item.page }}
                aria-current={route.page === item.page ? "page" : undefined}
                className="group flex items-baseline gap-1.5 fs-14 aria-[current=page]:text-(--pf-accent)"
              >
                <span className="pf-mono fs-10 text-(--pf-muted)">{String(i + 1).padStart(2, "0")}</span>
                <span className="group-hover:text-(--pf-accent)">{item.label}</span>
              </SiteLink>
            ))}
          </nav>
          <div className="hidden items-center gap-4 @4xl:flex">
            <AvailabilityDot className="fs-12 text-(--pf-muted)" withNote={false} />
            <SiteLink to={{ page: "contact" }} className={cn(primary, "h-9 px-4 fs-14")}>{profile.primaryCta || "Get in touch"}</SiteLink>
          </div>
          <button type="button" className="grid size-10 place-items-center @4xl:hidden" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
        {open && (
          <nav aria-label="Mobile" className="border-t border-(--pf-border) bg-(--pf-bg) @4xl:hidden">
            <ul className={cn(wrap, "py-3")}>
              {nav.map((item, i) => (
                <li key={item.page}>
                  <SiteLink to={{ page: item.page }} onClick={() => setOpen(false)} className="flex items-baseline gap-3 border-b border-(--pf-border) py-4 pf-heading fs-24 last:border-0">
                    <span className="pf-mono fs-11 text-(--pf-muted)">{String(i + 1).padStart(2, "0")}</span>
                    {item.label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="mt-24 border-t border-(--pf-border)">
        <div className={cn(wrap, "flex flex-col gap-6 py-10 @4xl:flex-row @4xl:items-center @4xl:justify-between")}>
          <p className="pf-mono fs-12 text-(--pf-muted)">© <CurrentYear /> {profile.name}. {profile.location}</p>
          <SocialLinks className="fs-14" />
        </div>
      </footer>
    </>
  )
}

function SectionHead({ index, id, title, eyebrow, intro, action }: { index: number; id: string; title: string; eyebrow: string; intro?: string; action?: ReactNode }) {
  return (
    <div className="grid gap-4 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] @4xl:gap-10">
      <p className={mono}>
        <span className="text-(--pf-accent)">§{String(index).padStart(2, "0")}</span> <Editable path={headingPath(id, "eyebrow")} value={eyebrow} />
      </p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h2 id={`h-${id}`} className="pf-heading fs-[clamp(1.75rem,3.6cqi,2.75rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-balance"><Editable path={headingPath(id, "title")} value={title} /></h2>
          {intro && <p className="mt-3 max-w-[60ch] text-(--pf-muted)"><Editable path={headingPath(id, "intro")} value={intro} multiline /></p>}
        </div>
        {action}
      </div>
    </div>
  )
}

function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className={cn("scroll-mt-20 py-16 @4xl:py-24", className)}>
      <div className={wrap}>{children}</div>
    </section>
  )
}

/** Section number in the user's current order. */
function useIndex() {
  return useBlockIndex() + 1
}

function Hero() {
  const { profile, skills } = useContent()
  const focus = skills[0]?.items.slice(0, 4).join(" · ")
  const rows: [string, ReactNode][] = [
    ["Based in", profile.location],
    ["Focus", focus],
    ["Status", <AvailabilityDot key="a" />],
    ...profile.trust.slice(0, 2).map((t, i): [string, ReactNode] => [i === 0 ? "Track record" : "", t]),
  ].filter(([, v]) => Boolean(v)) as [string, ReactNode][]
  return (
    <section className="relative pt-14 pb-16 @4xl:pt-24 @4xl:pb-24">
      <div className={cn(wrap, "grid items-end gap-12 @5xl:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]")}>
        <Reveal>
          <p className={mono}>
            <span className="text-(--pf-accent)">●</span> <Editable path="profile.name" value={profile.name} placeholder="Your name" />
          </p>
          <h1 className="mt-5 pf-heading fs-[clamp(2.5rem,6.2cqi,5.25rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-balance">
            <Editable path="profile.headline" value={profile.headline} placeholder="Your professional headline" />
          </h1>
          {profile.intro && <p className="mt-6 max-w-[56ch] fs-18 text-(--pf-muted)"><Editable path="profile.intro" value={profile.intro} multiline /></p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <SiteLink to={{ page: "contact" }} className={primary}>
              <Editable path="profile.primaryCta" value={profile.primaryCta} placeholder="Start a project" /> <ArrowRight className="size-4" aria-hidden />
            </SiteLink>
            <SiteLink to={{ page: "work" }} className={ghost}><Editable path="profile.secondaryCta" value={profile.secondaryCta} placeholder="View work" /></SiteLink>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="overflow-hidden rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-surface)">
          <div className="flex items-center justify-between border-b border-(--pf-border) px-4 py-2.5">
            <span className={mono}>profile.spec</span>
            <span className="flex gap-1.5" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-(--pf-border)" />)}</span>
          </div>
          {profile.photo && <MediaView media={profile.photo} ratio="16/9" className="border-b border-(--pf-border)" imgClassName="grayscale-[35%] transition duration-500 hover:grayscale-0" eager />}
          <dl className="divide-y divide-(--pf-border)">
            {rows.map(([k, v], i) => (
              <div key={i} className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 px-4 py-3 fs-14">
                <dt className={cn(mono, "pt-0.5 fs-11")}>{k}</dt>
                <dd className="min-w-0">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
      {profile.heroMedia && (
        <Reveal className={cn(wrap, "mt-16")}>
          <figure>
            <MediaView media={profile.heroMedia} ratio="21/9" className="rounded-(--pf-radius) border border-(--pf-border)" eager />
            {profile.heroMedia.caption && <figcaption className={cn(mono, "mt-3")}>fig. 01 — {profile.heroMedia.caption}</figcaption>}
          </figure>
        </Reveal>
      )}
    </section>
  )
}

function ProjectRow({ project, index }: { project: Project; index: number }) {
  return (
    <li className="group relative border-t border-(--pf-border) last:border-b">
      <SiteLink to={{ page: "project", slug: project.slug }} className="grid items-center gap-4 py-6 transition-colors @2xl:grid-cols-[48px_minmax(0,1fr)_160px_64px_24px] @2xl:gap-6 @2xl:py-7">
        <span className="pf-mono fs-12 text-(--pf-muted)">{String(index + 1).padStart(2, "0")}</span>
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-3">
            <span className="pf-heading fs-[clamp(1.35rem,2.6cqi,2rem)] leading-tight font-semibold tracking-tight transition-colors group-hover:text-(--pf-accent)">{project.title}</span>
            {project.sample && <SampleTag />}
          </span>
          {project.summary && <span className="mt-1.5 block max-w-[60ch] fs-15 text-(--pf-muted)">{project.summary}</span>}
        </span>
        <span className="fs-14 text-(--pf-muted)">{project.category}</span>
        <span className="pf-mono fs-12 text-(--pf-muted)">{project.year}</span>
        <ArrowUpRight className="hidden size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 @2xl:block" aria-hidden />
      </SiteLink>
      <ProjectCover
        project={project}
        ratio="4/3"
        className="pointer-events-none absolute top-1/2 right-28 z-10 hidden w-56 -translate-y-1/2 rotate-2 rounded-(--pf-radius) opacity-0 shadow-2xl transition-[opacity,rotate] duration-300 group-hover:rotate-0 group-hover:opacity-100 @5xl:block"
      />
    </li>
  )
}

function ProjectCard({ project, large }: { project: Project; large?: boolean }) {
  return (
    <Reveal as="article" className="group">
      <SiteLink to={{ page: "project", slug: project.slug }} className={cn("block", large && "grid items-center gap-8 @4xl:grid-cols-2")}>
        <ProjectCover project={project} ratio={large ? "4/3" : "3/2"} className="rounded-(--pf-radius) border border-(--pf-border)" imgClassName="transition-transform duration-700 group-hover:scale-[1.03]" />
        <div className={cn(large ? "" : "mt-5")}>
          <p className={cn(mono, "flex flex-wrap items-center gap-3")}>
            <span>{project.category}</span><span>{project.year}</span>{project.sample && <SampleTag />}
          </p>
          <h3 className={cn("mt-2 pf-heading leading-tight font-semibold tracking-tight group-hover:text-(--pf-accent)", large ? "fs-[clamp(1.75rem,3.4cqi,2.75rem)]" : "fs-22")}>{project.title}</h3>
          {project.summary && <p className="mt-2 max-w-[56ch] text-(--pf-muted)">{project.summary}</p>}
          {project.tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((t) => <li key={t} className="rounded-full border border-(--pf-border) px-2.5 py-0.5 pf-mono fs-11 text-(--pf-muted)">{t}</li>)}
            </ul>
          )}
        </div>
      </SiteLink>
    </Reveal>
  )
}

function ProjectList({ projects }: { projects: Project[] }) {
  const { portfolio } = useSite()
  const layout = portfolio.design.projectLayout
  if (layout === "grid" || layout === "masonry") {
    return <div className="grid gap-x-8 gap-y-14 @3xl:grid-cols-2">{projects.map((p) => <ProjectCard key={p.id} project={p} />)}</div>
  }
  if (layout === "showcase") {
    return <div className="space-y-20">{projects.map((p) => <ProjectCard key={p.id} project={p} large />)}</div>
  }
  return <ol>{projects.map((p, i) => <ProjectRow key={p.id} project={p} index={i} />)}</ol>
}

function Projects({ variant }: SectionProps) {
  const h = useHeading("projects", { eyebrow: "Selected work", title: "Projects I've designed, built and shipped." })
  const featured = useFeatured(variant === "home" ? 5 : undefined)
  const all = useContent().projects
  return (
    <Section id="projects">
      <SectionHead
        index={useIndex()}
        id="projects"
        {...h}
        action={all.length > featured.length && (
          <SiteLink to={{ page: "work" }} className="inline-flex items-center gap-1.5 fs-15 font-medium hover:text-(--pf-accent)">All projects <ArrowRight className="size-4" aria-hidden /></SiteLink>
        )}
      />
      <div className="mt-12"><ProjectList projects={featured} /></div>
    </Section>
  )
}

function About({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("about", { eyebrow: "About", title: "A dependable engineer, not a black box." })
  const paras = paragraphs(profile.bio || profile.intro)
  return (
    <Section id="about">
      <SectionHead index={useIndex()} id="about" eyebrow={h.eyebrow} title={h.title} intro={h.intro} />
      <div className="mt-10 grid gap-10 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
        <div className="hidden @4xl:block">
          {variant === "page" && profile.photo && <MediaView media={profile.photo} ratio="4/5" className="rounded-(--pf-radius) border border-(--pf-border)" />}
        </div>
        <div className="max-w-3xl space-y-5">
          {(variant === "home" ? paras.slice(0, 1) : paras).map((p, i) => (
            <p key={i} className={i === 0 ? "pf-heading fs-[clamp(1.25rem,2.4cqi,1.75rem)] leading-snug tracking-tight" : "fs-17 text-(--pf-muted)"}>{p}</p>
          ))}
          {variant === "home" && paras.length > 1 && (
            <SiteLink to={{ page: "about" }} className="inline-flex items-center gap-1.5 font-medium text-(--pf-accent) hover:underline">More about me <ArrowRight className="size-4" aria-hidden /></SiteLink>
          )}
        </div>
      </div>
    </Section>
  )
}

function Stats() {
  const { stats } = useContent()
  const h = useHeading("stats", { eyebrow: "By the numbers", title: "Track record" })
  return (
    <Section id="stats" className="py-12 @4xl:py-16">
      <h2 id="h-stats" className="sr-only">{h.title}</h2>
      <dl className="grid grid-cols-2 border-y border-(--pf-border) @4xl:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.id} className={cn("px-1 py-8 @4xl:px-6", i % 2 === 1 && "border-l border-(--pf-border)", i > 1 && "@max-4xl:border-t", i > 0 && "@4xl:border-l")}>
            <dt className={cn(mono, "order-2 mt-2 flex flex-wrap items-center gap-2 normal-case")}>{s.label}{s.sample && <SampleTag />}</dt>
            <dd className="pf-heading fs-[clamp(2rem,4.4cqi,3.25rem)] leading-none font-semibold tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

function Skills() {
  const { skills } = useContent()
  const h = useHeading("skills", { eyebrow: "Toolkit", title: "Tools and practices I work with." })
  return (
    <Section id="skills">
      <SectionHead index={useIndex()} id="skills" {...h} />
      <div className="mt-12 grid gap-px overflow-hidden rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-border) @2xl:grid-cols-2 @5xl:grid-cols-4">
        {skills.filter((g) => g.items.length).map((g) => (
          <div key={g.id} className="bg-(--pf-surface) p-6">
            <h3 className={mono}>{g.name}</h3>
            <ul className="mt-4 space-y-2">
              {g.items.map((s) => <li key={s} className="flex items-center gap-2.5 fs-15"><span className="size-1 rounded-full bg-(--pf-accent)" aria-hidden />{s}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Services({ variant }: SectionProps) {
  const { services } = useContent()
  const h = useHeading("services", { eyebrow: "Services", title: "Ways we can work together." })
  return (
    <Section id="services">
      <SectionHead index={useIndex()} id="services" {...h} />
      <ol className="mt-12">
        {services.map((s, i) => (
          <Reveal as="li" key={s.id} className="grid gap-6 border-t border-(--pf-border) py-8 last:border-b @4xl:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,4fr)] @4xl:gap-10">
            <div>
              <span className="pf-mono fs-12 text-(--pf-accent)">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 flex flex-wrap items-center gap-2 pf-heading fs-22 leading-tight font-semibold tracking-tight">{s.title}{s.sample && <SampleTag />}</h3>
            </div>
            <p className="text-(--pf-muted)">{s.summary}</p>
            <div>
              {s.deliverables.length > 0 && (
                <ul className="space-y-1.5 fs-15">
                  {(variant === "home" ? s.deliverables.slice(0, 4) : s.deliverables).map((d) => (
                    <li key={d} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-(--pf-accent)" aria-hidden />{d}</li>
                  ))}
                </ul>
              )}
              {(s.price || s.turnaround) && (
                <p className="mt-4 flex flex-wrap gap-x-4 pf-mono fs-12 text-(--pf-muted)">
                  {s.price && <span>{s.price}</span>}{s.turnaround && <span>{s.turnaround}</span>}
                </p>
              )}
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}

function ExperienceSection() {
  const { experience } = useContent()
  const h = useHeading("experience", { eyebrow: "Experience", title: "Where I've worked and learned." })
  return (
    <Section id="experience">
      <SectionHead index={useIndex()} id="experience" {...h} />
      <ul className="mt-12">
        {experience.map((e) => (
          <li key={e.id} className="grid gap-2 border-t border-(--pf-border) py-6 last:border-b @4xl:grid-cols-[minmax(0,3fr)_minmax(0,4fr)_minmax(0,5fr)] @4xl:gap-10">
            <span className="pf-mono fs-13 text-(--pf-muted)">{e.period}</span>
            <span>
              <span className="block font-semibold">{e.title}</span>
              <span className="flex flex-wrap items-center gap-2 text-(--pf-muted)">{e.org}{e.sample && <SampleTag />}</span>
            </span>
            {e.summary && <span className="text-(--pf-muted)">{e.summary}</span>}
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Process() {
  const { process } = useContent()
  const h = useHeading("process", { eyebrow: "Process", title: "How a project runs." })
  return (
    <Section id="process">
      <SectionHead index={useIndex()} id="process" {...h} />
      <ol className="mt-12 grid gap-px overflow-hidden rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-border) @2xl:grid-cols-2 @5xl:grid-cols-4">
        {process.map((s, i) => (
          <li key={s.id} className="bg-(--pf-bg) p-6">
            <span className="pf-mono fs-12 text-(--pf-accent)">step_{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-6 pf-heading fs-20 font-semibold tracking-tight">{s.title}</h3>
            <p className="mt-2 fs-15 text-(--pf-muted)">{s.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Testimonials() {
  const { testimonials } = useContent()
  const h = useHeading("testimonials", { eyebrow: "Feedback", title: "What clients say." })
  return (
    <Section id="testimonials">
      <SectionHead index={useIndex()} id="testimonials" {...h} />
      <div className="mt-12 grid gap-5 @3xl:grid-cols-2 @6xl:grid-cols-3">
        {testimonials.map((t) => (
          <Reveal as="article" key={t.id}>
            <figure className="flex h-full flex-col justify-between gap-8 rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-surface) p-6">
              <blockquote className="pf-heading fs-19 leading-snug tracking-tight">“{t.quote}”</blockquote>
              <figcaption className="flex items-center justify-between gap-3 fs-14">
                <span><span className="block font-semibold">{t.author}</span><span className="text-(--pf-muted)">{t.role}</span></span>
                {t.sample && <SampleTag />}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
      <SampleNote show={testimonials.some((t) => t.sample)} className="mt-6" />
    </Section>
  )
}

function FaqSection() {
  const h = useHeading("faq", { eyebrow: "FAQ", title: "Common questions." })
  return (
    <Section id="faq">
      <SectionHead index={useIndex()} id="faq" {...h} />
      <div className="mt-10 @4xl:ml-[25%]">
        <FaqList itemClassName="border-t border-(--pf-border) py-5 last:border-b" questionClassName="fs-18 font-medium" />
      </div>
    </Section>
  )
}

function Contact({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("contact", { eyebrow: "Contact", title: "Have a project in mind? Let's talk.", intro: "Tell me what you're building and where you're stuck. I reply within one business day." })
  const input = "w-full border border-(--pf-border) bg-(--pf-bg) px-3.5 py-2.5 fs-15 outline-none transition-colors focus:border-(--pf-accent) [border-radius:min(var(--pf-radius-btn),12px)]"
  return (
    <Section id="contact" className={variant === "home" ? "bg-(--pf-surface)" : ""}>
      <div className="grid gap-12 @5xl:grid-cols-2">
        <div>
          <p className={mono}><span className="text-(--pf-accent)">§{String(useIndex()).padStart(2, "0")}</span> <Editable path={headingPath("contact", "eyebrow")} value={h.eyebrow} /></p>
          <h2 id="h-contact" className="mt-4 pf-heading fs-[clamp(2rem,4.6cqi,3.5rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-balance"><Editable path={headingPath("contact", "title")} value={h.title} /></h2>
          {h.intro && <p className="mt-4 max-w-[48ch] text-(--pf-muted)"><Editable path={headingPath("contact", "intro")} value={h.intro} multiline /></p>}
          <dl className="mt-8 space-y-3 fs-15">
            {profile.email && <div className="flex gap-4"><dt className={cn(mono, "w-20 pt-0.5")}>Email</dt><dd><a className="underline-offset-4 hover:text-(--pf-accent) hover:underline" href={`mailto:${profile.email}`}>{profile.email}</a></dd></div>}
            {profile.bookingUrl && <div className="flex gap-4"><dt className={cn(mono, "w-20 pt-0.5")}>Call</dt><dd><a className="underline-offset-4 hover:text-(--pf-accent) hover:underline" href={profile.bookingUrl} target="_blank" rel="noopener noreferrer">Book a time</a></dd></div>}
            <div className="flex gap-4"><dt className={cn(mono, "w-20 pt-0.5")}>Status</dt><dd><AvailabilityDot /></dd></div>
          </dl>
        </div>
        <ContactForm classes={{ label: cn(mono, "fs-11"), input, button: primary }} />
      </div>
    </Section>
  )
}

const pageTitles: Record<Exclude<PageId, "home">, [string, string]> = {
  work: ["~/work", "Projects"],
  about: ["~/about", "About"],
  services: ["~/services", "Services"],
  contact: ["~/contact", "Contact"],
}

function PageHeader({ page }: { page: Exclude<PageId, "home"> }) {
  const { profile } = useContent()
  const [path, title] = pageTitles[page]
  const intro = page === "work" ? "Selected projects with the problem, the approach and the outcome." : page === "about" ? profile.headline : page === "services" ? "Clear scopes, honest estimates and steady progress." : ""
  if (page === "contact") return null
  return (
    <header className={cn(wrap, "pt-16 pb-4 @4xl:pt-24")}>
      <p className={mono}>{path}</p>
      <h1 className="mt-3 pf-heading fs-[clamp(2.75rem,7cqi,5.5rem)] leading-[0.95] font-semibold tracking-[-0.04em]">{title}</h1>
      {intro && <p className="mt-4 max-w-[56ch] fs-18 text-(--pf-muted)">{intro}</p>}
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
        <div role="group" aria-label="Filter by category" className="mb-10 flex flex-wrap gap-2">
          {[null, ...cats].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className="rounded-full border border-(--pf-border) px-3.5 py-1.5 pf-mono fs-12 transition-colors hover:border-(--pf-text) aria-pressed:border-(--pf-text) aria-pressed:bg-(--pf-text) aria-pressed:text-(--pf-bg)"
            >
              {c ?? "All"} <span className="opacity-60">{c ? projects.filter((p) => p.category === c).length : projects.length}</span>
            </button>
          ))}
        </div>
      )}
      <ProjectList projects={list} />
    </section>
  )
}

function ProjectDetail({ project }: { project: Project }) {
  const { projects } = useContent()
  const { prev, next } = neighbours(projects, project.slug)
  const meta: [string, string][] = ([["Client", project.client], ["Role", project.role], ["Year", project.year], ["Type", project.category]] as [string, string][]).filter(([, v]) => v)
  const story: [string, string][] = ([["Challenge", project.challenge], ["Approach", project.approach], ["Outcome", project.outcome]] as [string, string][]).filter(([, v]) => v)
  return (
    <article>
      <header className={cn(wrap, "pt-12 @4xl:pt-20")}>
        <SiteLink to={{ page: "work" }} className="inline-flex items-center gap-1.5 pf-mono fs-12 text-(--pf-muted) hover:text-(--pf-text)"><ArrowLeft className="size-3.5" aria-hidden /> ~/work</SiteLink>
        <div className="mt-6 flex flex-wrap items-center gap-3">{project.tags.map((t) => <span key={t} className={mono}>#{t}</span>)}{project.sample && <SampleTag />}</div>
        <h1 className="mt-3 max-w-5xl pf-heading fs-[clamp(2.5rem,6.4cqi,5rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-balance">{project.title}</h1>
        {project.summary && <p className="mt-5 max-w-[60ch] fs-19 text-(--pf-muted)">{project.summary}</p>}
        {meta.length > 0 && (
          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-border) @3xl:grid-cols-4">
            {meta.map(([k, v]) => <div key={k} className="bg-(--pf-bg) p-4"><dt className={cn(mono, "fs-11")}>{k}</dt><dd className="mt-1 fs-15 font-medium">{v}</dd></div>)}
          </dl>
        )}
      </header>
      {project.cover && <div className={cn(wrap, "mt-10")}><MediaView media={project.cover} ratio={project.cover.kind === "image" ? "16/9" : undefined} className="rounded-(--pf-radius) border border-(--pf-border)" eager /></div>}
      {project.results.length > 0 && (
        <div className={cn(wrap, "mt-12")}>
          <dl className="grid gap-px overflow-hidden rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-border) @3xl:grid-cols-3">
            {project.results.map((r) => (
              <div key={r.id} className="bg-(--pf-surface) p-6">
                <dd className="pf-heading fs-[clamp(1.75rem,3.6cqi,2.5rem)] leading-none font-semibold tracking-tight text-(--pf-accent)">{r.value}</dd>
                <dt className="mt-2 flex flex-wrap items-center gap-2 fs-14 text-(--pf-muted)">{r.label}{r.sample && <SampleTag />}</dt>
              </div>
            ))}
          </dl>
        </div>
      )}
      <div className={cn(wrap, "mt-16 space-y-14")}>
        {story.map(([k, v], i) => (
          <section key={k} className="grid gap-4 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] @4xl:gap-10">
            <h2 className={mono}><span className="text-(--pf-accent)">{String(i + 1).padStart(2, "0")}</span> {k}</h2>
            <div className="max-w-3xl space-y-4 fs-18 leading-relaxed">{paragraphs(v).map((p, j) => <p key={j}>{p}</p>)}</div>
          </section>
        ))}
        {project.highlights.length > 0 && (
          <section className="grid gap-4 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] @4xl:gap-10">
            <h2 className={mono}>Key details</h2>
            <ul className="grid max-w-3xl gap-3 @2xl:grid-cols-2">
              {project.highlights.map((x) => <li key={x} className="flex gap-2.5 rounded-(--pf-radius) border border-(--pf-border) p-4 fs-15"><Check className="mt-0.5 size-4 shrink-0 text-(--pf-accent)" aria-hidden />{x}</li>)}
            </ul>
          </section>
        )}
      </div>
      {project.gallery.length > 0 && (
        <div className={cn(wrap, "mt-16 grid gap-6 @3xl:grid-cols-2")}>
          {project.gallery.map((m, i) => (
            <figure key={i} className={cn(project.gallery.length % 2 === 1 && i === 0 && "@3xl:col-span-2")}>
              <MediaView media={m} ratio={m.kind === "image" ? (project.gallery.length % 2 === 1 && i === 0 ? "21/9" : "4/3") : undefined} className="rounded-(--pf-radius) border border-(--pf-border)" />
              {m.caption && <figcaption className={cn(mono, "mt-2 normal-case")}>{m.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      {project.links.length > 0 && (
        <div className={cn(wrap, "mt-12 flex flex-wrap gap-3")}>
          {project.links.map((l) => <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className={ghost}>{l.label} <ArrowUpRight className="size-4" aria-hidden /></a>)}
        </div>
      )}
      {next && prev && (
        <nav aria-label="More projects" className={cn(wrap, "mt-20 grid gap-4 border-t border-(--pf-border) pt-8 @2xl:grid-cols-2")}>
          <SiteLink to={{ page: "project", slug: prev.slug }} className="group"><span className={mono}>← Previous</span><span className="mt-1 block pf-heading fs-22 font-semibold group-hover:text-(--pf-accent)">{prev.title}</span></SiteLink>
          <SiteLink to={{ page: "project", slug: next.slug }} className="group @2xl:text-right"><span className={mono}>Next →</span><span className="mt-1 block pf-heading fs-22 font-semibold group-hover:text-(--pf-accent)">{next.title}</span></SiteLink>
        </nav>
      )}
    </article>
  )
}

export const devcraft: TemplateDefinition = {
  kit: { Section, Head: (p) => <SectionHead index={useIndex()} {...p} />, primary: primary, secondary: ghost, card: "rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-surface)" },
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
