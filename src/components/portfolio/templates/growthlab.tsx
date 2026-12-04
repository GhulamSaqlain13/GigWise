"use client"

import { useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CheckCircle2, Clock, Menu, X } from "lucide-react"
import { CurrentYear } from "@/components/marketing/current-year"
import type { PageId, Project } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { AvailabilityDot, ContactForm, FaqList, Reveal, SampleNote, SampleTag, SocialLinks } from "../site/bits"
import { SiteLink, useBlockIndex, useSite } from "../site/context"
import { Editable, headingPath } from "../site/editable"
import { MediaView, ProjectCover } from "../site/media"
import { categories, initials, neighbours, paragraphs, useContent, useFeatured, useHeading, useNav } from "../site/use-content"
import type { SectionProps, TemplateDefinition } from "./types"

// GrowthLab: conversion-focused and credible. Results lead, every section ends
// close to a call to action, and figures are always user-editable.

const wrap = "mx-auto w-full max-w-[1200px] px-5 @2xl:px-8"
const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-(--pf-radius-btn) px-6 fs-15 font-semibold transition-[background-color,box-shadow,opacity]"
const primary = cn(btn, "bg-(--pf-accent) text-(--pf-on-accent) shadow-[0_8px_24px_-10px_var(--pf-accent)] hover:opacity-90")
const secondary = cn(btn, "border border-(--pf-border) bg-(--pf-bg) hover:border-(--pf-text)")
const card = "rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-bg)"
const eyebrowCls = "inline-flex items-center gap-2 rounded-full bg-(--pf-soft) px-3 py-1 fs-13 font-semibold text-(--pf-accent)"

function Shell({ children }: { children: ReactNode }) {
  const { portfolio, route } = useSite()
  const { profile } = portfolio.content
  const nav = useNav()
  const [open, setOpen] = useState(false)
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-(--pf-border) bg-(--pf-bg)/90 backdrop-blur-lg">
        <div className={cn(wrap, "flex h-[72px] items-center justify-between gap-6")}>
          <SiteLink to={{ page: "home" }} className="flex min-w-0 items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-(--pf-accent) pf-heading fs-14 font-bold text-(--pf-on-accent)">{initials(profile.name)}</span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate pf-heading fs-16 font-semibold">{profile.name || "Your name"}</span>
              <span className="block truncate fs-12 text-(--pf-muted)">{profile.headline}</span>
            </span>
          </SiteLink>
          <nav aria-label="Main" className="hidden items-center gap-1 @4xl:flex">
            {nav.map((item) => (
              <SiteLink key={item.page} to={{ page: item.page }} aria-current={route.page === item.page ? "page" : undefined}
                className="rounded-full px-4 py-2 fs-15 font-medium text-(--pf-muted) transition-colors hover:text-(--pf-text) aria-[current=page]:bg-(--pf-surface) aria-[current=page]:text-(--pf-text)">
                {item.label}
              </SiteLink>
            ))}
          </nav>
          <SiteLink to={{ page: "contact" }} className={cn(primary, "hidden h-10 px-5 fs-14 @4xl:inline-flex")}>{profile.primaryCta || "Book a call"}</SiteLink>
          <button type="button" className="grid size-10 place-items-center rounded-full border border-(--pf-border) @4xl:hidden" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
        {open && (
          <nav aria-label="Mobile" className="border-t border-(--pf-border) @4xl:hidden">
            <div className={cn(wrap, "space-y-1 py-4")}>
              {nav.map((item) => (
                <SiteLink key={item.page} to={{ page: item.page }} onClick={() => setOpen(false)} className="block rounded-(--pf-radius) px-3 py-3 fs-17 font-medium hover:bg-(--pf-surface)">{item.label}</SiteLink>
              ))}
              <SiteLink to={{ page: "contact" }} onClick={() => setOpen(false)} className={cn(primary, "mt-3 w-full")}>{profile.primaryCta || "Book a call"}</SiteLink>
            </div>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="border-t border-(--pf-border) bg-(--pf-surface)">
        <div className={cn(wrap, "grid gap-8 py-12 @3xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]")}>
          <div>
            <p className="pf-heading fs-18 font-semibold">{profile.name}</p>
            <p className="mt-2 max-w-sm fs-14 text-(--pf-muted)">{profile.headline}</p>
          </div>
          <ul className="space-y-2 fs-14">
            {nav.map((n) => <li key={n.page}><SiteLink to={{ page: n.page }} className="text-(--pf-muted) hover:text-(--pf-text)">{n.label}</SiteLink></li>)}
          </ul>
          <div className="space-y-3 fs-14">
            {profile.email && <a href={`mailto:${profile.email}`} className="block font-medium hover:text-(--pf-accent)">{profile.email}</a>}
            <SocialLinks className="flex-col gap-2 text-(--pf-muted)" />
          </div>
        </div>
        <p className={cn(wrap, "border-t border-(--pf-border) py-5 fs-13 text-(--pf-muted)")}>© <CurrentYear /> {profile.name}. All rights reserved.</p>
      </footer>
    </>
  )
}

/** Alternate sections sit on a soft band when the background detail is on. */
function useBand() {
  const { portfolio } = useSite()
  const index = useBlockIndex()
  return portfolio.design.backgroundDetail && index % 2 === 0
}

function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  const band = useBand()
  return (
    <section id={id} aria-labelledby={`h-${id}`} className={cn("scroll-mt-20 py-20 @4xl:py-24", band && "bg-(--pf-surface)", className)}>
      <div className={wrap}>{children}</div>
    </section>
  )
}

function Head({ id, eyebrow, title, intro, center = true }: { id: string; eyebrow: string; title: string; intro?: string; center?: boolean }) {
  return (
    <div className={cn("max-w-2xl", center && "mx-auto text-center")}>
      {eyebrow && <p className={eyebrowCls}><Editable path={headingPath(id, "eyebrow")} value={eyebrow} /></p>}
      <h2 id={`h-${id}`} className="mt-4 pf-heading fs-[clamp(1.85rem,3.6cqi,2.75rem)] leading-[1.12] font-semibold tracking-[-0.02em] text-balance"><Editable path={headingPath(id, "title")} value={title} /></h2>
      {intro && <p className="mt-4 fs-17 text-(--pf-muted)"><Editable path={headingPath(id, "intro")} value={intro} multiline /></p>}
    </div>
  )
}

function Hero() {
  const { profile, stats } = useContent()
  const chips = stats.slice(0, 2)
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(60%_60%_at_80%_0%,var(--pf-soft),transparent)]" />
      <div className={cn(wrap, "grid items-center gap-14 pt-14 pb-20 @5xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] @5xl:pt-20")}>
        <Reveal>
          <AvailabilityDot className={cn(eyebrowCls, "bg-(--pf-surface) text-(--pf-text)")} />
          <h1 className="mt-6 pf-heading fs-[clamp(2.4rem,5.4cqi,4.25rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance">
            <Editable path="profile.headline" value={profile.headline} placeholder="Your professional headline" />
          </h1>
          {profile.intro && <p className="mt-5 max-w-[52ch] fs-18 text-(--pf-muted)"><Editable path="profile.intro" value={profile.intro} multiline /></p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <SiteLink to={{ page: "contact" }} className={primary}><Editable path="profile.primaryCta" value={profile.primaryCta} placeholder="Book a call" /> <ArrowRight className="size-4" aria-hidden /></SiteLink>
            <SiteLink to={{ page: "work" }} className={secondary}><Editable path="profile.secondaryCta" value={profile.secondaryCta} placeholder="See case studies" /></SiteLink>
          </div>
          {profile.trust.length > 0 && (
            <ul className="mt-9 grid gap-2.5 fs-15 @2xl:grid-cols-2">
              {profile.trust.map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-(--pf-accent)" aria-hidden />{t}</li>)}
            </ul>
          )}
        </Reveal>
        <Reveal delay={0.1} className="relative">
          {profile.heroMedia || profile.photo ? (
            <MediaView media={(profile.heroMedia ?? profile.photo)!} ratio="4/3" className={cn(card, "shadow-[0_40px_80px_-40px_rgb(0_0_0/0.35)]")} eager />
          ) : (
            <div className={cn(card, "aspect-[4/3] bg-(--pf-soft)")} />
          )}
          {chips.map((s, i) => (
            <div key={s.id} className={cn("absolute max-w-[220px] rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-bg) p-4 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.3)]", i === 0 ? "-bottom-6 left-4 @2xl:-left-6" : "top-6 right-4 hidden @2xl:-right-6 @2xl:block")}>
              <p className="pf-heading fs-28 leading-none font-semibold text-(--pf-accent)">{s.value}</p>
              <p className="mt-1.5 fs-13 leading-snug text-(--pf-muted)">{s.label}</p>
              {s.sample && <SampleTag className="mt-2" />}
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

function Stats() {
  const { stats } = useContent()
  const h = useHeading("stats", { eyebrow: "Results", title: "Numbers clients care about" })
  return (
    <Section id="stats" className="py-14 @4xl:py-16">
      <h2 id="h-stats" className="sr-only">{h.title}</h2>
      <dl className="grid gap-px overflow-hidden rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-border) @2xl:grid-cols-2 @5xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.id} className="bg-(--pf-bg) p-7">
            <dd className="pf-heading fs-[clamp(2rem,3.6cqi,2.75rem)] leading-none font-semibold tracking-tight">{s.value}</dd>
            <dt className="mt-3 fs-15 text-(--pf-muted)">{s.label}</dt>
            {s.sample && <SampleTag className="mt-3" />}
          </div>
        ))}
      </dl>
      <SampleNote show={stats.some((s) => s.sample)} className="mt-4 text-center" />
    </Section>
  )
}

function Services({ variant }: SectionProps) {
  const { services } = useContent()
  const h = useHeading("services", { eyebrow: "Services", title: "Clear packages, measurable outcomes", intro: "Start with an audit or jump straight into execution. Every engagement has a defined scope and reporting." })
  return (
    <Section id="services">
      <Head id="services" {...h} />
      <div className={cn("mt-14 grid gap-5", services.length > 2 ? "@3xl:grid-cols-2 @5xl:grid-cols-3" : "@3xl:grid-cols-2")}>
        {services.map((s) => (
          <Reveal as="article" key={s.id} className={cn(card, "flex flex-col p-7 transition-shadow hover:shadow-[0_24px_48px_-28px_rgb(0_0_0/0.3)]")}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="pf-heading fs-20 font-semibold">{s.title}</h3>
              {s.sample && <SampleTag />}
            </div>
            <p className="mt-2 fs-15 text-(--pf-muted)">{s.summary}</p>
            {(s.price || s.turnaround) && (
              <div className="mt-6 border-t border-(--pf-border) pt-5">
                {s.price && <p className="pf-heading fs-28 font-semibold tracking-tight">{s.price}</p>}
                {s.turnaround && <p className="mt-1 flex items-center gap-1.5 fs-14 text-(--pf-muted)"><Clock className="size-4" aria-hidden />{s.turnaround}</p>}
              </div>
            )}
            {s.deliverables.length > 0 && (
              <ul className="mt-5 flex-1 space-y-2.5 fs-15">
                {(variant === "home" ? s.deliverables.slice(0, 5) : s.deliverables).map((d) => <li key={d} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-(--pf-accent)" aria-hidden />{d}</li>)}
              </ul>
            )}
            <SiteLink to={{ page: "contact" }} className={cn(secondary, "mt-7 w-full hover:border-(--pf-accent) hover:text-(--pf-accent)")}>Get started</SiteLink>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function CaseCard({ project, wide }: { project: Project; wide?: boolean }) {
  return (
    <Reveal as="article" className="group h-full">
      <SiteLink to={{ page: "project", slug: project.slug }} className={cn(card, "flex h-full overflow-hidden transition-shadow hover:shadow-[0_30px_60px_-32px_rgb(0_0_0/0.35)]", wide ? "flex-col @4xl:flex-row" : "flex-col")}>
        <ProjectCover project={project} ratio="16/9" className={cn(wide && "@4xl:aspect-auto! @4xl:w-1/2")} imgClassName="transition-transform duration-500 group-hover:scale-[1.03]" />
        <div className={cn("flex flex-1 flex-col p-6", wide && "@4xl:p-10")}>
          <div className="flex flex-wrap items-center gap-2">
            {project.category && <span className="rounded-full bg-(--pf-surface) px-2.5 py-1 fs-12 font-semibold">{project.category}</span>}
            {project.sample && <SampleTag />}
          </div>
          <h3 className={cn("mt-4 pf-heading font-semibold tracking-tight group-hover:text-(--pf-accent)", wide ? "fs-28" : "fs-21")}>{project.title}</h3>
          {project.summary && <p className="mt-2 fs-15 text-(--pf-muted)">{project.summary}</p>}
          {project.results.length > 0 && (
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-(--pf-border) pt-5">
              {project.results.slice(0, 2).map((r) => (
                <div key={r.id}><dd className="pf-heading fs-24 leading-none font-semibold text-(--pf-accent)">{r.value}</dd><dt className="mt-1.5 fs-13 text-(--pf-muted)">{r.label}</dt></div>
              ))}
            </dl>
          )}
          <span className="mt-auto inline-flex items-center gap-1.5 pt-6 fs-14 font-semibold">Read case study <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
        </div>
      </SiteLink>
    </Reveal>
  )
}

function CaseList({ projects }: { projects: Project[] }) {
  const { portfolio } = useSite()
  const layout = portfolio.design.projectLayout
  if (layout === "list" || layout === "showcase") return <div className="space-y-6">{projects.map((p) => <CaseCard key={p.id} project={p} wide />)}</div>
  return (
    <div className="grid gap-6 @3xl:grid-cols-2">
      {projects.map((p, i) => {
        const lastOdd = projects.length % 2 === 1 && i === projects.length - 1 && projects.length > 1
        return <div key={p.id} className={cn(lastOdd && "@3xl:col-span-2")}><CaseCard project={p} wide={lastOdd} /></div>
      })}
    </div>
  )
}

function Projects({ variant }: SectionProps) {
  const h = useHeading("projects", { eyebrow: "Case studies", title: "Real problems, measurable results" })
  const featured = useFeatured(variant === "home" ? 4 : undefined)
  return (
    <Section id="projects">
      <Head id="projects" {...h} />
      <div className="mt-14"><CaseList projects={featured} /></div>
      {variant === "home" && (
        <div className="mt-10 text-center"><SiteLink to={{ page: "work" }} className={secondary}>View all case studies <ArrowRight className="size-4" aria-hidden /></SiteLink></div>
      )}
    </Section>
  )
}

function Process() {
  const { process } = useContent()
  const h = useHeading("process", { eyebrow: "How it works", title: "A simple, transparent process" })
  return (
    <Section id="process">
      <Head id="process" {...h} />
      <ol className="relative mt-14 grid gap-10 @3xl:grid-cols-2 @5xl:grid-cols-4 @5xl:gap-6">
        <span aria-hidden className="absolute top-6 right-[12%] left-[12%] hidden h-px bg-(--pf-border) @5xl:block" />
        {process.map((s, i) => (
          <li key={s.id} className="relative @5xl:text-center">
            <span className="relative grid size-12 place-items-center rounded-full border border-(--pf-border) bg-(--pf-bg) pf-heading fs-16 font-semibold text-(--pf-accent) @5xl:mx-auto">{i + 1}</span>
            <h3 className="mt-5 pf-heading fs-18 font-semibold">{s.title}</h3>
            <p className="mt-2 fs-15 text-(--pf-muted)">{s.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Testimonials() {
  const { testimonials } = useContent()
  const h = useHeading("testimonials", { eyebrow: "Testimonials", title: "What clients say" })
  return (
    <Section id="testimonials">
      <Head id="testimonials" {...h} />
      <div className="mt-14 grid gap-5 @3xl:grid-cols-2 @5xl:grid-cols-3">
        {testimonials.map((t) => (
          <Reveal as="article" key={t.id}>
            <figure className={cn(card, "flex h-full flex-col p-7")}>
              <blockquote className="flex-1 fs-16 leading-relaxed">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-(--pf-soft) fs-13 font-semibold text-(--pf-accent)">{initials(t.author)}</span>
                <span className="min-w-0 flex-1 fs-14"><span className="block font-semibold">{t.author}</span><span className="text-(--pf-muted)">{t.role}</span></span>
                {t.sample && <SampleTag />}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
      <SampleNote show={testimonials.some((t) => t.sample)} className="mt-5 text-center" />
    </Section>
  )
}

function About({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("about", { eyebrow: "About", title: `Hi, I'm ${profile.name.split(" ")[0] || "there"}.` })
  const paras = paragraphs(profile.bio || profile.intro)
  return (
    <Section id="about">
      <div className="grid items-center gap-12 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {profile.photo && <MediaView media={profile.photo} ratio="4/5" className={cn(card, "mx-auto w-full max-w-md")} />}
        <div>
          <Head id="about" eyebrow={h.eyebrow} title={h.title} intro={h.intro} center={false} />
          <div className="mt-5 space-y-4 fs-17 text-(--pf-muted)">
            {(variant === "home" ? paras.slice(0, 2) : paras).map((p, i) => <p key={i}>{p}</p>)}
          </div>
          {variant === "home" && <SiteLink to={{ page: "about" }} className="mt-6 inline-flex items-center gap-1.5 font-semibold text-(--pf-accent) hover:underline">More about me <ArrowRight className="size-4" aria-hidden /></SiteLink>}
        </div>
      </div>
    </Section>
  )
}

function Skills() {
  const { skills } = useContent()
  const h = useHeading("skills", { eyebrow: "Expertise", title: "Channels and tools" })
  return (
    <Section id="skills">
      <Head id="skills" {...h} />
      <div className="mt-12 grid gap-5 @3xl:grid-cols-2">
        {skills.filter((g) => g.items.length).map((g) => (
          <div key={g.id} className={cn(card, "p-7")}>
            <h3 className="pf-heading fs-17 font-semibold">{g.name}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">{g.items.map((s) => <li key={s} className="rounded-full border border-(--pf-border) px-3 py-1.5 fs-14">{s}</li>)}</ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

function ExperienceSection() {
  const { experience } = useContent()
  const h = useHeading("experience", { eyebrow: "Experience", title: "Background & credentials" })
  return (
    <Section id="experience">
      <Head id="experience" {...h} />
      <ol className="mx-auto mt-12 max-w-3xl space-y-4">
        {experience.map((e) => (
          <li key={e.id} className={cn(card, "flex flex-col gap-2 p-6 @2xl:flex-row @2xl:items-start @2xl:justify-between")}>
            <div>
              <h3 className="font-semibold">{e.title}</h3>
              <p className="flex flex-wrap items-center gap-2 fs-15 text-(--pf-muted)">{e.org}{e.sample && <SampleTag />}</p>
              {e.summary && <p className="mt-2 fs-15 text-(--pf-muted)">{e.summary}</p>}
            </div>
            <span className="shrink-0 rounded-full bg-(--pf-surface) px-3 py-1 fs-13 font-medium">{e.period}</span>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function FaqSection() {
  const h = useHeading("faq", { eyebrow: "FAQ", title: "Questions, answered" })
  return (
    <Section id="faq">
      <div className="grid gap-10 @4xl:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <div>
          <Head id="faq" {...h} center={false} />
          <SiteLink to={{ page: "contact" }} className={cn(secondary, "mt-6")}>Ask something else</SiteLink>
        </div>
        <FaqList className="space-y-3" itemClassName={cn(card, "p-5")} questionClassName="fs-16 font-semibold" answerClassName="fs-15" />
      </div>
    </Section>
  )
}

function Contact({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("contact", { eyebrow: "Get started", title: "Ready to grow with a plan you can measure?", intro: "Tell me about your goals and current numbers. You'll get a reply with honest next steps within one business day." })
  const input = "w-full rounded-[10px] border border-(--pf-border) bg-(--pf-bg) px-4 py-3 fs-15 outline-none transition-shadow focus:border-(--pf-accent) focus:ring-4 focus:ring-(--pf-soft)"
  if (variant === "home") {
    return (
      <section id="contact" aria-labelledby="h-contact" className="py-20">
        <div className={wrap}>
          <div className="relative overflow-hidden rounded-[calc(var(--pf-radius)*1.4)] bg-(--pf-accent) px-6 py-14 text-center text-(--pf-on-accent) @3xl:px-16">
            <div aria-hidden className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10" />
            <h2 id="h-contact" className="relative mx-auto max-w-2xl pf-heading fs-[clamp(1.85rem,4cqi,3rem)] leading-[1.1] font-semibold tracking-[-0.02em] text-balance"><Editable path={headingPath("contact", "title")} value={h.title} /></h2>
            {h.intro && <p className="relative mx-auto mt-4 max-w-xl fs-17 opacity-85"><Editable path={headingPath("contact", "intro")} value={h.intro} multiline /></p>}
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <SiteLink to={{ page: "contact" }} className={cn(btn, "bg-(--pf-on-accent) text-(--pf-accent) hover:opacity-90")}>{profile.primaryCta || "Book a call"} <ArrowRight className="size-4" aria-hidden /></SiteLink>
              {profile.bookingUrl && <a href={profile.bookingUrl} target="_blank" rel="noopener noreferrer" className={cn(btn, "border border-current/40 hover:bg-white/10")}>Schedule a call</a>}
            </div>
          </div>
        </div>
      </section>
    )
  }
  return (
    <section id="contact" aria-labelledby="h-contact" className="py-16">
      <div className={cn(wrap, "grid gap-10 @5xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
        <div>
          <Head id="contact" eyebrow={h.eyebrow} title={h.title} intro={h.intro} center={false} />
          <ul className="mt-8 space-y-3 fs-15">
            {profile.email && <li><a href={`mailto:${profile.email}`} className="font-semibold hover:text-(--pf-accent)">{profile.email}</a></li>}
            {profile.bookingUrl && <li><a href={profile.bookingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-(--pf-accent) hover:underline">Book a call directly <ArrowUpRight className="size-4" aria-hidden /></a></li>}
            <li><AvailabilityDot className="text-(--pf-muted)" /></li>
          </ul>
        </div>
        <div className={cn(card, "p-6 @3xl:p-8")}>
          <ContactForm classes={{ label: "fs-14 font-medium", input, button: primary }} />
        </div>
      </div>
    </section>
  )
}

const pageCopy: Record<Exclude<PageId, "home">, [string, string, string]> = {
  work: ["Case studies", "Results, and how we got there", "Each project shows the starting point, what changed and what it achieved."],
  about: ["About", "The person behind the plan", ""],
  services: ["Services", "Ways to work together", "Fixed-scope projects and ongoing retainers, each with clear deliverables."],
  contact: ["Contact", "Let's talk about your goals", ""],
}

function PageHeader({ page }: { page: Exclude<PageId, "home"> }) {
  if (page === "contact") return null
  const [eyebrow, title, intro] = pageCopy[page]
  return (
    <header className="border-b border-(--pf-border) bg-(--pf-surface)">
      <div className={cn(wrap, "py-16 text-center @4xl:py-20")}>
        <p className={eyebrowCls}>{eyebrow}</p>
        <h1 className="mx-auto mt-4 max-w-3xl pf-heading fs-[clamp(2.25rem,5cqi,3.75rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">{title}</h1>
        {intro && <p className="mx-auto mt-4 max-w-xl fs-17 text-(--pf-muted)">{intro}</p>}
      </div>
    </header>
  )
}

function WorkIndex() {
  const { projects } = useContent()
  const cats = categories(projects)
  const [filter, setFilter] = useState<string | null>(null)
  const list = filter ? projects.filter((p) => p.category === filter) : projects
  return (
    <section className={cn(wrap, "py-14")}>
      {cats.length > 1 && (
        <div role="group" aria-label="Filter by category" className="mb-10 flex flex-wrap justify-center gap-2">
          {[null, ...cats].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}
              className="rounded-full border border-(--pf-border) px-4 py-2 fs-14 font-medium transition-colors hover:border-(--pf-text) aria-pressed:border-(--pf-accent) aria-pressed:bg-(--pf-accent) aria-pressed:text-(--pf-on-accent)">
              {c ?? "All work"}
            </button>
          ))}
        </div>
      )}
      <CaseList projects={list} />
    </section>
  )
}

function ProjectDetail({ project }: { project: Project }) {
  const { projects, profile } = useContent()
  const { next } = neighbours(projects, project.slug)
  const facts = ([["Client", project.client], ["Role", project.role], ["Year", project.year], ["Category", project.category]] as [string, string][]).filter(([, v]) => v)
  const story: [string, string][] = ([["The challenge", project.challenge], ["The approach", project.approach], ["The outcome", project.outcome]] as [string, string][]).filter(([, v]) => v)
  return (
    <article>
      <header className="border-b border-(--pf-border) bg-(--pf-surface)">
        <div className={cn(wrap, "py-14 @4xl:py-20")}>
          <SiteLink to={{ page: "work" }} className="inline-flex items-center gap-1.5 fs-14 font-medium text-(--pf-muted) hover:text-(--pf-text)"><ArrowLeft className="size-4" aria-hidden /> All case studies</SiteLink>
          <div className="mt-6 flex flex-wrap items-center gap-2">{project.category && <span className={eyebrowCls}>{project.category}</span>}{project.sample && <SampleTag />}</div>
          <h1 className="mt-4 max-w-4xl pf-heading fs-[clamp(2.25rem,5cqi,3.75rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">{project.title}</h1>
          {project.summary && <p className="mt-4 max-w-2xl fs-18 text-(--pf-muted)">{project.summary}</p>}
          {project.results.length > 0 && (
            <dl className="mt-10 grid gap-4 @3xl:grid-cols-3">
              {project.results.map((r) => (
                <div key={r.id} className={cn(card, "p-6")}>
                  <dd className="pf-heading fs-[clamp(1.85rem,3.4cqi,2.5rem)] leading-none font-semibold text-(--pf-accent)">{r.value}</dd>
                  <dt className="mt-2 fs-14 text-(--pf-muted)">{r.label}</dt>
                </div>
              ))}
            </dl>
          )}
        </div>
      </header>
      <div className={cn(wrap, "grid gap-12 py-16 @5xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]")}>
        <div className="min-w-0 space-y-12">
          {project.cover && <MediaView media={project.cover} ratio={project.cover.kind === "image" ? "16/9" : undefined} className={card} eager />}
          {story.map(([k, v]) => (
            <section key={k}>
              <h2 className="pf-heading fs-24 font-semibold">{k}</h2>
              <div className="mt-3 space-y-4 fs-17 leading-relaxed text-(--pf-muted)">{paragraphs(v).map((p, i) => <p key={i}>{p}</p>)}</div>
            </section>
          ))}
          {project.gallery.length > 0 && (
            <div className="grid gap-4 @3xl:grid-cols-2">{project.gallery.map((m, i) => <MediaView key={i} media={m} ratio={m.kind === "image" ? "4/3" : undefined} className={card} />)}</div>
          )}
        </div>
        <aside className="space-y-5 @5xl:sticky @5xl:top-24 @5xl:self-start">
          {facts.length > 0 && (
            <dl className={cn(card, "divide-y divide-(--pf-border)")}>
              {facts.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-5 py-3.5 fs-14"><dt className="text-(--pf-muted)">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
            </dl>
          )}
          {project.highlights.length > 0 && (
            <div className={cn(card, "p-5")}>
              <h2 className="fs-14 font-semibold">What was delivered</h2>
              <ul className="mt-3 space-y-2 fs-14">{project.highlights.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-(--pf-accent)" aria-hidden />{x}</li>)}</ul>
            </div>
          )}
          {project.links.map((l) => <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className={cn(secondary, "w-full")}>{l.label} <ArrowUpRight className="size-4" aria-hidden /></a>)}
          <div className="rounded-(--pf-radius) bg-(--pf-accent) p-6 text-(--pf-on-accent)">
            <p className="pf-heading fs-18 font-semibold">Want results like these?</p>
            <SiteLink to={{ page: "contact" }} className={cn(btn, "mt-4 h-10 w-full bg-(--pf-on-accent) px-4 fs-14 text-(--pf-accent)")}>{profile.primaryCta || "Book a call"}</SiteLink>
          </div>
        </aside>
      </div>
      {next && next.id !== project.id && (
        <div className={cn(wrap, "pb-6")}><SiteLink to={{ page: "project", slug: next.slug }} className="group flex items-center justify-between gap-4 border-t border-(--pf-border) pt-8"><span><span className="fs-13 text-(--pf-muted)">Next case study</span><span className="block pf-heading fs-22 font-semibold group-hover:text-(--pf-accent)">{next.title}</span></span><ArrowRight className="size-5 shrink-0" aria-hidden /></SiteLink></div>
      )}
    </article>
  )
}

export const growthlab: TemplateDefinition = {
  kit: { Section, Head: (p) => <Head {...p} />, primary: primary, secondary: secondary, card: card },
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
