"use client"

import { Fragment, useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Asterisk, X } from "lucide-react"
import { CurrentYear } from "@/components/marketing/current-year"
import type { Media, PageId, Project } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { AvailabilityDot, ContactForm, FaqList, Lightbox, Reveal, SampleNote, SampleTag, SocialLinks, useScrollLock } from "../site/bits"
import { SiteLink, useSite } from "../site/context"
import { Editable, headingPath } from "../site/editable"
import { MediaView, ProjectCover } from "../site/media"
import { categories, neighbours, paragraphs, useContent, useFeatured, useHeading, useNav } from "../site/use-content"
import type { SectionProps, TemplateDefinition } from "./types"

// StudioCanvas: bold editorial. Oversized display type, an inline portrait in the
// headline, a running ticker, offset galleries and a full-screen menu.

const wrap = "mx-auto w-full max-w-[1400px] px-5 @2xl:px-10"
const display = "pf-heading font-extrabold tracking-[-0.045em] leading-[0.9]"
const pill = "inline-flex h-12 items-center gap-2 rounded-(--pf-radius-btn) px-6 fs-15 font-semibold transition-[background-color,color,transform] active:scale-[0.98]"
const solid = cn(pill, "bg-(--pf-text) text-(--pf-bg) hover:bg-(--pf-accent) hover:text-(--pf-on-accent)")
const label = "fs-12 font-semibold tracking-[0.12em] uppercase"

function Shell({ children }: { children: ReactNode }) {
  const { portfolio } = useSite()
  const { profile } = portfolio.content
  const nav = useNav()
  const [open, setOpen] = useState(false)
  useScrollLock(open)
  return (
    <>
      {portfolio.design.backgroundDetail && <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 pf-grain opacity-[0.07] mix-blend-multiply" />}
      <header className={cn(wrap, "flex items-center justify-between gap-4 py-6")}>
        <SiteLink to={{ page: "home" }} className="min-w-0 truncate pf-heading fs-20 font-extrabold tracking-tight">
          {profile.name || "Your name"}<span className="text-(--pf-accent)">.</span>
        </SiteLink>
        <div className="flex items-center gap-3">
          <SiteLink to={{ page: "contact" }} className="hidden fs-15 font-semibold underline decoration-2 underline-offset-[6px] hover:text-(--pf-accent) @2xl:inline">
            {profile.primaryCta || "Let's talk"}
          </SiteLink>
          <button type="button" onClick={() => setOpen(true)} aria-expanded={open} className="h-10 rounded-full border-2 border-(--pf-text) px-5 fs-14 font-bold transition-colors hover:bg-(--pf-text) hover:text-(--pf-bg)">
            Menu
          </button>
        </div>
      </header>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-(--pf-accent) text-(--pf-on-accent)">
          <div className={cn(wrap, "flex items-center justify-between py-6")}>
            <span className="pf-heading fs-20 font-extrabold">{profile.name}</span>
            <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-11 place-items-center rounded-full border-2 border-current">
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <nav aria-label="Main" className={cn(wrap, "flex flex-1 flex-col justify-center py-10")}>
            <ul>
              {[{ page: "home" as const, label: "Home" }, ...nav].map((item, i) => (
                <li key={item.page}>
                  <SiteLink to={{ page: item.page }} onClick={() => setOpen(false)} className={cn(display, "group flex items-baseline gap-4 py-1 fs-[clamp(3rem,11cqi,8rem)] transition-transform hover:translate-x-3")}>
                    <span className="fs-14 font-semibold tracking-normal opacity-60">0{i + 1}</span>
                    {item.label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className={cn(wrap, "flex flex-wrap items-end justify-between gap-6 pb-8 fs-15")}>
            {profile.email && <a href={`mailto:${profile.email}`} className="font-semibold underline underline-offset-4">{profile.email}</a>}
            <SocialLinks linkClassName="hover:opacity-70 hover:text-current" />
          </div>
        </div>
      )}
      <main>{children}</main>
      <footer className="mt-28 overflow-hidden border-t-2 border-(--pf-text)">
        <div className={cn(wrap, "grid gap-8 py-10 @3xl:grid-cols-3")}>
          <p className="fs-15">{profile.headline}</p>
          {profile.email && <a href={`mailto:${profile.email}`} className="fs-15 font-semibold underline underline-offset-4 hover:text-(--pf-accent)">{profile.email}</a>}
          <SocialLinks className="fs-15 font-semibold @3xl:justify-end" />
        </div>
        <p aria-hidden className={cn(display, "px-3 pb-2 fs-[clamp(3.5rem,15.5cqi,15rem)] whitespace-nowrap text-(--pf-text)")}>
          {(profile.name || "Your name").split(" ")[0]}<span className="text-(--pf-accent)">*</span>
        </p>
        <p className={cn(wrap, "pb-6 fs-12 text-(--pf-muted)")}>© <CurrentYear /> {profile.name}</p>
      </footer>
    </>
  )
}

function Head({ id, eyebrow, title, intro, action, center }: { id: string; eyebrow: string; title: string; intro?: string; action?: ReactNode; center?: boolean }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6", center && "justify-center text-center")}>
      <div className={cn("max-w-4xl", center && "mx-auto")}>
        {eyebrow && <p className={cn(label, "flex items-center gap-2 text-(--pf-accent)", center && "justify-center")}><Asterisk className="size-4" aria-hidden /><Editable path={headingPath(id, "eyebrow")} value={eyebrow} /></p>}
        <h2 id={`h-${id}`} className={cn(display, "mt-4 fs-[clamp(2.5rem,7cqi,6rem)] text-balance")}><Editable path={headingPath(id, "title")} value={title} /></h2>
        {intro && <p className="mt-5 max-w-[52ch] fs-18 text-(--pf-muted)"><Editable path={headingPath(id, "intro")} value={intro} multiline /></p>}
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
  const { profile } = useContent()
  const words = (profile.headline || "Your professional headline").split(" ")
  const at = Math.min(2, words.length)
  return (
    <section className={cn(wrap, "pt-10 pb-16 @4xl:pt-20")}>
      <Reveal>
        <h1 className={cn(display, "fs-[clamp(3.25rem,10.5cqi,10.5rem)] text-balance")}>
          {words.map((w, i) => (
            <Fragment key={i}>
              {i === at && profile.photo && (
                <span className="mx-[0.12em] inline-block h-[0.78em] w-[1.5em] translate-y-[0.06em] overflow-hidden rounded-full align-baseline">
                  <MediaView media={profile.photo} ratio="none" className="size-full" eager />
                </span>
              )}
              <span className={i === words.length - 1 ? "text-(--pf-accent)" : undefined}>{w}</span>{" "}
            </Fragment>
          ))}
        </h1>
      </Reveal>
      <Reveal delay={0.1} className="mt-12 grid items-end gap-8 border-t-2 border-(--pf-text) pt-8 @4xl:grid-cols-[minmax(0,1fr)_auto]">
        <div className="max-w-2xl">
          {profile.intro && <p className="fs-[clamp(1.15rem,2cqi,1.5rem)] leading-snug"><Editable path="profile.intro" value={profile.intro} multiline /></p>}
          <AvailabilityDot className="mt-5 fs-14 text-(--pf-muted)" />
        </div>
        <div className="flex flex-wrap gap-3">
          <SiteLink to={{ page: "work" }} className={solid}><Editable path="profile.secondaryCta" value={profile.secondaryCta} placeholder="See the work" /> <ArrowRight className="size-4" aria-hidden /></SiteLink>
          <SiteLink to={{ page: "contact" }} className={cn(pill, "border-2 border-(--pf-text) hover:bg-(--pf-text) hover:text-(--pf-bg)")}><Editable path="profile.primaryCta" value={profile.primaryCta} placeholder="Start a project" /></SiteLink>
        </div>
      </Reveal>
      <Ticker />
    </section>
  )
}

/** Running band of service names (or skills). Pauses on hover; static with reduced motion. */
function Ticker() {
  const { services, skills } = useContent()
  const items = services.length ? services.map((s) => s.title) : skills.flatMap((g) => g.items).slice(0, 8)
  if (!items.length) return null
  const row = (hidden?: boolean) => (
    <span aria-hidden={hidden} className="flex shrink-0 items-center">
      {items.map((t, i) => (
        <span key={i} className="flex items-center gap-6 pr-6 pf-heading fs-[clamp(1.5rem,3cqi,2.5rem)] font-extrabold tracking-tight whitespace-nowrap">
          {t}<Asterisk className="size-7" aria-hidden />
        </span>
      ))}
    </span>
  )
  return (
    <div className="-mx-5 mt-16 -rotate-1 overflow-hidden bg-(--pf-accent) py-4 text-(--pf-on-accent) @2xl:-mx-10">
      <div className="flex w-max animate-pf-marquee hover:[animation-play-state:paused]">{row()}{row(true)}</div>
    </div>
  )
}

function WorkCard({ project, index, ratio, onOpen }: { project: Project; index: number; ratio?: "4/5" | "none"; onOpen?: () => void }) {
  const body = (
    <>
      <div className="relative overflow-hidden rounded-(--pf-radius)">
        <ProjectCover project={project} ratio={ratio ?? project.cover?.ratio ?? "4/5"} imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
        <span className="absolute top-4 left-4 grid size-11 place-items-center rounded-full bg-(--pf-bg) opacity-0 transition-[opacity,transform] duration-300 group-hover:rotate-45 group-hover:opacity-100">
          <ArrowUpRight className="size-5" aria-hidden />
        </span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="pf-heading fs-24 leading-tight font-extrabold tracking-tight">{project.title}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-2 fs-14 text-(--pf-muted)">{project.category}{project.sample && <SampleTag />}</p>
        </div>
        <span className="pf-heading fs-14 font-bold text-(--pf-muted)">({String(index + 1).padStart(2, "0")})</span>
      </div>
    </>
  )
  return (
    <Reveal as="article" className="group">
      {onOpen ? <button type="button" onClick={onOpen} className="block w-full text-left">{body}</button> : <SiteLink to={{ page: "project", slug: project.slug }} className="block">{body}</SiteLink>}
    </Reveal>
  )
}

function Gallery({ projects }: { projects: Project[] }) {
  const { portfolio } = useSite()
  const layout = portfolio.design.projectLayout
  if (layout === "showcase") {
    return (
      <div className="space-y-6">
        {projects.map((p) => (
          <Reveal as="article" key={p.id} className="group">
            <SiteLink to={{ page: "project", slug: p.slug }} className="relative block overflow-hidden rounded-(--pf-radius)">
              <ProjectCover project={p} ratio="21/9" className="@max-2xl:aspect-[4/5]!" imgClassName="transition-transform duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-black/10 to-transparent p-6 text-white @3xl:p-10">
                <div>
                  <p className={cn(label, "flex items-center gap-2 opacity-80")}>{p.category}{p.sample && <SampleTag />}</p>
                  <h3 className={cn(display, "mt-2 fs-[clamp(2rem,5cqi,4.5rem)]")}>{p.title}</h3>
                </div>
              </div>
            </SiteLink>
          </Reveal>
        ))}
      </div>
    )
  }
  if (layout === "grid") {
    return <div className="grid gap-x-6 gap-y-14 @3xl:grid-cols-2 @6xl:grid-cols-3">{projects.map((p, i) => <WorkCard key={p.id} project={p} index={i} ratio="4/5" />)}</div>
  }
  // Masonry: two offset columns, each image at its own ratio.
  const cols = [projects.filter((_, i) => i % 2 === 0), projects.filter((_, i) => i % 2 === 1)]
  return (
    <div className="grid gap-x-8 gap-y-14 @3xl:grid-cols-2 @3xl:gap-x-14">
      {cols.map((col, c) => (
        <div key={c} className={cn("space-y-14 @3xl:space-y-24", c === 1 && "@3xl:pt-40")}>
          {col.map((p) => <WorkCard key={p.id} project={p} index={projects.indexOf(p)} />)}
        </div>
      ))}
    </div>
  )
}

function Projects({ variant }: SectionProps) {
  const h = useHeading("projects", { eyebrow: "Selected work", title: "Work that gets kept, shared and remembered." })
  const featured = useFeatured(variant === "home" ? 6 : undefined)
  return (
    <Section id="projects">
      <Head id="projects" {...h} action={<SiteLink to={{ page: "work" }} className={solid}>All work <ArrowRight className="size-4" aria-hidden /></SiteLink>} />
      <div className="mt-16"><Gallery projects={featured} /></div>
    </Section>
  )
}

function About({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("about", { eyebrow: "About", title: "Hello there." })
  const paras = paragraphs(profile.bio || profile.intro)
  return (
    <Section id="about" className="bg-(--pf-surface)">
      <div className="grid items-start gap-12 @4xl:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] @4xl:gap-20">
        <div>
          <p className={cn(label, "flex items-center gap-2 text-(--pf-accent)")}><Asterisk className="size-4" aria-hidden /><Editable path={headingPath("about", "eyebrow")} value={h.eyebrow} /></p>
          <h2 id="h-about" className="sr-only">{h.title}</h2>
          <div className="mt-6 space-y-6">
            {(variant === "home" ? paras.slice(0, 1) : paras).map((p, i) => (
              <p key={i} className={i === 0 ? "pf-heading fs-[clamp(1.6rem,3.6cqi,3rem)] leading-[1.12] font-bold tracking-[-0.025em]" : "max-w-[60ch] fs-18 text-(--pf-muted)"}>{p}</p>
            ))}
          </div>
          {variant === "home" && (
            <SiteLink to={{ page: "about" }} className="mt-8 inline-flex items-center gap-2 fs-16 font-bold underline decoration-2 underline-offset-[6px] hover:text-(--pf-accent)">More about me <ArrowRight className="size-4" aria-hidden /></SiteLink>
          )}
        </div>
        {profile.photo && (
          <Reveal className="mx-auto w-full max-w-sm rotate-2 transition-transform duration-500 hover:rotate-0">
            <MediaView media={profile.photo} ratio="4/5" className="rounded-(--pf-radius) shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)]" />
          </Reveal>
        )}
      </div>
    </Section>
  )
}

function Stats() {
  const { stats } = useContent()
  return (
    <Section id="stats" className="py-14 @4xl:py-20">
      <h2 id="h-stats" className="sr-only">Highlights</h2>
      <dl className="grid gap-10 @3xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.id} className="border-t-2 border-(--pf-text) pt-5">
            <dd className={cn(display, "fs-[clamp(3rem,7cqi,6rem)] text-(--pf-accent)")}>{s.value}</dd>
            <dt className="mt-3 flex flex-wrap items-center gap-2 fs-16 font-semibold">{s.label}{s.sample && <SampleTag />}</dt>
          </div>
        ))}
      </dl>
    </Section>
  )
}

function Skills() {
  const { skills } = useContent()
  const h = useHeading("skills", { eyebrow: "Capabilities", title: "What I bring to the table." })
  return (
    <Section id="skills">
      <Head id="skills" {...h} />
      <div className="mt-12 space-y-10">
        {skills.filter((g) => g.items.length).map((g) => (
          <div key={g.id} className="grid gap-4 @4xl:grid-cols-[220px_minmax(0,1fr)]">
            <h3 className={cn(label, "pt-3 text-(--pf-muted)")}>{g.name}</h3>
            <ul className="flex flex-wrap gap-2.5">
              {g.items.map((s) => <li key={s} className="rounded-full border-2 border-(--pf-text) px-5 py-2 pf-heading fs-18 font-bold transition-colors hover:bg-(--pf-accent) hover:text-(--pf-on-accent) hover:border-(--pf-accent)">{s}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Services({ variant }: SectionProps) {
  const { services } = useContent()
  const h = useHeading("services", { eyebrow: "Services", title: "How I can help." })
  return (
    <Section id="services">
      <Head id="services" {...h} />
      <ul className="mt-14 border-b-2 border-(--pf-text)">
        {services.map((s, i) => (
          <li key={s.id} className="group border-t-2 border-(--pf-text) transition-colors hover:bg-(--pf-accent) hover:text-(--pf-on-accent)">
            <div className="grid gap-6 px-1 py-8 transition-[padding] group-hover:px-5 @4xl:grid-cols-[80px_minmax(0,5fr)_minmax(0,6fr)] @4xl:py-10">
              <span className="pf-heading fs-16 font-bold opacity-60">0{i + 1}</span>
              <h3 className="flex flex-wrap items-center gap-3 pf-heading fs-[clamp(1.75rem,3.6cqi,3rem)] leading-none font-extrabold tracking-[-0.03em]">{s.title}{s.sample && <SampleTag />}</h3>
              <div className="space-y-4 fs-16">
                <p className="opacity-80">{s.summary}</p>
                {s.deliverables.length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {(variant === "home" ? s.deliverables.slice(0, 4) : s.deliverables).map((d) => <li key={d} className="rounded-full border border-current/40 px-3 py-1 fs-13">{d}</li>)}
                  </ul>
                )}
                {(s.price || s.turnaround) && <p className="fs-14 font-bold">{[s.price, s.turnaround].filter(Boolean).join(" · ")}</p>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function ExperienceSection() {
  const { experience } = useContent()
  const h = useHeading("experience", { eyebrow: "Experience", title: "Studios & stories." })
  return (
    <Section id="experience">
      <Head id="experience" {...h} />
      <ul className="mt-12">
        {experience.map((e) => (
          <li key={e.id} className="grid gap-2 border-t border-(--pf-border) py-6 @3xl:grid-cols-[200px_minmax(0,1fr)_minmax(0,1fr)]">
            <span className="fs-14 font-semibold text-(--pf-muted)">{e.period}</span>
            <span className="pf-heading fs-22 font-extrabold tracking-tight">{e.title}</span>
            <span className="flex flex-wrap items-center gap-2 text-(--pf-muted)">{e.org}{e.sample && <SampleTag />}{e.summary && <span className="block w-full fs-15">{e.summary}</span>}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Process() {
  const { process } = useContent()
  const h = useHeading("process", { eyebrow: "Process", title: "From first chat to final files." })
  return (
    <Section id="process">
      <Head id="process" {...h} />
      <ol className="mt-14 grid gap-5 @3xl:grid-cols-2 @6xl:grid-cols-4">
        {process.map((s, i) => (
          <Reveal as="li" key={s.id} delay={i * 0.06} className="rounded-(--pf-radius) border-2 border-(--pf-text) p-7">
            <span className="pf-heading fs-[clamp(3rem,5cqi,4.5rem)] leading-none font-extrabold text-transparent [-webkit-text-stroke:2px_var(--pf-accent)]">0{i + 1}</span>
            <h3 className="mt-8 pf-heading fs-24 font-extrabold tracking-tight">{s.title}</h3>
            <p className="mt-2 text-(--pf-muted)">{s.description}</p>
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}

function Testimonials() {
  const { testimonials } = useContent()
  const [i, setI] = useState(0)
  const h = useHeading("testimonials", { eyebrow: "Kind words", title: "Clients on working together" })
  const t = testimonials[Math.min(i, testimonials.length - 1)]
  if (!t) return null
  const go = (d: number) => setI((i + d + testimonials.length) % testimonials.length)
  return (
    <Section id="testimonials" className="bg-(--pf-text) text-(--pf-bg)">
      <p className={cn(label, "flex items-center gap-2 text-(--pf-accent)")}><Asterisk className="size-4" aria-hidden /><Editable path={headingPath("testimonials", "eyebrow")} value={h.eyebrow} /></p>
      <h2 id="h-testimonials" className="sr-only">{h.title}</h2>
      <figure className="mt-8" aria-live="polite">
        <blockquote key={t.id} className={cn(display, "max-w-5xl fs-[clamp(1.9rem,4.6cqi,4rem)] leading-[1.02] tracking-[-0.035em]")}>“{t.quote}”</blockquote>
        <figcaption className="mt-10 flex flex-wrap items-center justify-between gap-6">
          <span className="flex flex-wrap items-center gap-3 fs-16"><strong>{t.author}</strong><span className="opacity-60">{t.role}</span>{t.sample && <SampleTag />}</span>
          {testimonials.length > 1 && (
            <span className="flex items-center gap-3">
              <span className="fs-14 tabular-nums opacity-60">{i + 1}/{testimonials.length}</span>
              <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="grid size-12 place-items-center rounded-full border-2 border-current transition-colors hover:bg-(--pf-accent) hover:border-(--pf-accent) hover:text-(--pf-on-accent)"><ArrowLeft className="size-5" aria-hidden /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="grid size-12 place-items-center rounded-full border-2 border-current transition-colors hover:bg-(--pf-accent) hover:border-(--pf-accent) hover:text-(--pf-on-accent)"><ArrowRight className="size-5" aria-hidden /></button>
            </span>
          )}
        </figcaption>
      </figure>
      <SampleNote show={testimonials.some((x) => x.sample)} className="mt-10 text-current opacity-60" />
    </Section>
  )
}

function FaqSection() {
  const h = useHeading("faq", { eyebrow: "FAQ", title: "Good questions." })
  return (
    <Section id="faq">
      <div className="grid gap-10 @4xl:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <Head id="faq" {...h} />
        <FaqList itemClassName="border-t-2 border-(--pf-text) py-6 last:border-b-2" questionClassName="pf-heading fs-22 font-extrabold tracking-tight" />
      </div>
    </Section>
  )
}

function Contact({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("contact", { eyebrow: "Contact", title: "Let's make something worth keeping." })
  const input = "w-full border-0 border-b-2 border-(--pf-text) bg-transparent px-0 py-3 fs-18 outline-none placeholder:text-(--pf-muted) focus:border-(--pf-accent)"
  return (
    <Section id="contact" className={variant === "home" ? "border-t-2 border-(--pf-text)" : ""}>
      <Head id="contact" {...h} />
      <div className="mt-14 grid gap-14 @5xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-6">
          {profile.email && <a href={`mailto:${profile.email}`} className="block pf-heading fs-[clamp(1.4rem,3cqi,2.25rem)] font-extrabold break-all underline decoration-(--pf-accent) decoration-4 underline-offset-8 hover:text-(--pf-accent)">{profile.email}</a>}
          <AvailabilityDot className="fs-15 text-(--pf-muted)" />
          {profile.location && <p className="fs-15 text-(--pf-muted)">{profile.location}</p>}
          <SocialLinks className="fs-16 font-bold" />
        </div>
        <ContactForm classes={{ label: cn(label, "text-(--pf-muted)"), input, button: solid }} buttonLabel="Send it over" />
      </div>
    </Section>
  )
}

const pageTitles: Record<Exclude<PageId, "home">, string> = { work: "Work", about: "About", services: "Services", contact: "Say hello" }

function PageHeader({ page }: { page: Exclude<PageId, "home"> }) {
  if (page === "contact") return null
  return (
    <header className={cn(wrap, "pt-12 @4xl:pt-20")}>
      <h1 className={cn(display, "fs-[clamp(4rem,16cqi,14rem)]")}>{pageTitles[page]}<span className="text-(--pf-accent)">.</span></h1>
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
        <div role="group" aria-label="Filter by category" className="mb-14 flex flex-wrap gap-2 border-y-2 border-(--pf-text) py-4">
          {[null, ...cats].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}
              className="rounded-full px-4 py-1.5 fs-15 font-bold transition-colors hover:text-(--pf-accent) aria-pressed:bg-(--pf-text) aria-pressed:text-(--pf-bg)">
              {c ?? "Everything"}
            </button>
          ))}
        </div>
      )}
      <Gallery projects={list} />
    </section>
  )
}

function ProjectDetail({ project }: { project: Project }) {
  const { projects } = useContent()
  const { next } = neighbours(projects, project.slug)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const media: Media[] = [...(project.cover ? [project.cover] : []), ...project.gallery]
  const story: [string, string][] = ([["The brief", project.challenge], ["The idea", project.approach], ["The result", project.outcome]] as [string, string][]).filter(([, v]) => v)
  return (
    <article>
      <header className={cn(wrap, "pt-10 @4xl:pt-16")}>
        <SiteLink to={{ page: "work" }} className="inline-flex items-center gap-2 fs-14 font-bold hover:text-(--pf-accent)"><ArrowLeft className="size-4" aria-hidden /> All work</SiteLink>
        <h1 className={cn(display, "mt-8 fs-[clamp(3rem,10cqi,9rem)] text-balance")}>{project.title}</h1>
        <dl className="mt-10 grid grid-cols-2 gap-6 border-t-2 border-(--pf-text) pt-6 @3xl:grid-cols-4">
          {([["Client", project.client], ["Role", project.role], ["Year", project.year], ["Discipline", project.category]] as [string, string][]).filter(([, v]) => v).map(([k, v]) => (
            <div key={k}><dt className={cn(label, "text-(--pf-muted)")}>{k}</dt><dd className="mt-1 fs-17 font-semibold">{v}</dd></div>
          ))}
        </dl>
        {project.sample && <p className="mt-4"><SampleTag /> <span className="fs-13 text-(--pf-muted)">Illustrative project from the template demo.</span></p>}
      </header>
      {media[0] && (
        <div className={cn(wrap, "mt-12")}>
          <button type="button" onClick={() => setLightbox(0)} className="block w-full overflow-hidden rounded-(--pf-radius)" aria-label="View image full screen">
            <MediaView media={media[0]} ratio={media[0].kind === "image" ? "16/9" : undefined} eager />
          </button>
        </div>
      )}
      <div className={cn(wrap, "mt-20 grid gap-14 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
        <p className="pf-heading fs-[clamp(1.5rem,3cqi,2.5rem)] leading-[1.1] font-bold tracking-tight">{project.summary}</p>
        <div className="space-y-10">
          {story.map(([k, v]) => (
            <section key={k}>
              <h2 className={cn(label, "text-(--pf-accent)")}>{k}</h2>
              <div className="mt-3 space-y-4 fs-18">{paragraphs(v).map((p, i) => <p key={i}>{p}</p>)}</div>
            </section>
          ))}
          {project.highlights.length > 0 && (
            <ul className="flex flex-wrap gap-2">{project.highlights.map((x) => <li key={x} className="rounded-full border-2 border-(--pf-text) px-4 py-1.5 fs-14 font-semibold">{x}</li>)}</ul>
          )}
          {project.links.length > 0 && (
            <div className="flex flex-wrap gap-3">{project.links.map((l) => <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className={solid}>{l.label} <ArrowUpRight className="size-4" aria-hidden /></a>)}</div>
          )}
        </div>
      </div>
      {media.length > 1 && (
        <div className={cn(wrap, "mt-20 columns-1 gap-6 @3xl:columns-2 [&>*]:mb-6")}>
          {media.slice(1).map((m, i) => (
            <button key={i} type="button" onClick={() => setLightbox(i + 1)} className="block w-full break-inside-avoid overflow-hidden rounded-(--pf-radius)" aria-label={`View ${m.alt || "image"} full screen`}>
              <MediaView media={m} />
            </button>
          ))}
        </div>
      )}
      <Lightbox items={media} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />
      {next && next.id !== project.id && (
        <SiteLink to={{ page: "project", slug: next.slug }} className={cn(wrap, "group mt-28 block border-t-2 border-(--pf-text) pt-8")}>
          <span className={cn(label, "text-(--pf-muted)")}>Next project</span>
          <span className={cn(display, "mt-3 flex items-center gap-4 fs-[clamp(2.5rem,7cqi,6rem)] group-hover:text-(--pf-accent)")}>{next.title} <ArrowRight className="size-[0.6em] shrink-0 transition-transform group-hover:translate-x-3" aria-hidden /></span>
        </SiteLink>
      )}
    </article>
  )
}

export const studiocanvas: TemplateDefinition = {
  kit: { Section, Head: Head, primary: solid, secondary: cn(pill, "border-2 border-(--pf-text) hover:bg-(--pf-text) hover:text-(--pf-bg)"), card: "rounded-(--pf-radius) border-2 border-(--pf-text) bg-(--pf-bg)" },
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
