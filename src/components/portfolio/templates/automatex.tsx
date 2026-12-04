"use client"

import { useState, type ReactNode } from "react"
import { motion } from "motion/react"
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Menu, X } from "lucide-react"
import { CurrentYear } from "@/components/marketing/current-year"
import type { PageId, Project } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { AvailabilityDot, ContactForm, FaqList, Reveal, SampleNote, SampleTag, SocialLinks } from "../site/bits"
import { SiteLink, useSite } from "../site/context"
import { Editable, headingPath } from "../site/editable"
import { MediaView, ProjectCover } from "../site/media"
import { categories, initials, neighbours, paragraphs, useContent, useFeatured, useHeading, useNav } from "../site/use-content"
import type { SectionProps, TemplateDefinition } from "./types"

// AutomateX: structured and technical. Every diagram is drawn from the user's
// own words (project highlights or process steps), so it suits any systems
// work, not just AI. Nothing here is decoration for its own sake.

const wrap = "mx-auto w-full max-w-[1240px] px-5 @2xl:px-8"
const mono = "pf-mono fs-12 tracking-wide"
const btn = "inline-flex h-11 items-center gap-2 rounded-(--pf-radius-btn) px-5 fs-14 font-medium transition-[background-color,border-color,opacity]"
const primary = cn(btn, "bg-(--pf-accent) text-(--pf-on-accent) hover:opacity-90")
const outline = cn(btn, "border border-(--pf-border) bg-(--pf-surface) hover:border-(--pf-accent)")
const panel = "rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-surface)"

function stepKind(i: number, n: number) {
  return i === 0 ? "trigger" : i === n - 1 ? "output" : "step"
}

/** Vertical workflow built from a list of steps, with a signal travelling along it. */
function Flow({ steps, title, className }: { steps: string[]; title?: string; className?: string }) {
  const { animate } = useSite()
  if (!steps.length) return null
  return (
    <figure className={cn(panel, "p-5 @2xl:p-6", className)} aria-label={title ? `Workflow: ${title}` : "Workflow"}>
      {title && <figcaption className={cn(mono, "mb-5 flex items-center justify-between gap-3 text-(--pf-muted)")}><span className="truncate">{title}</span><span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />live</span></figcaption>}
      <ol className="relative">
        <span aria-hidden className="absolute top-5 bottom-5 left-[19px] w-px bg-[repeating-linear-gradient(to_bottom,var(--pf-border)_0_6px,transparent_6px_10px)]" />
        {animate && (
          <motion.span
            aria-hidden
            className="absolute left-[16px] size-[7px] rounded-full bg-(--pf-accent) shadow-[0_0_12px_var(--pf-accent)]"
            initial={{ top: "8%" }}
            animate={{ top: ["8%", "88%"] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.6 }}
          />
        )}
        {steps.map((s, i) => (
          <li key={i} className="relative flex items-center gap-4 py-2">
            <span className={cn("relative z-10 grid size-10 shrink-0 place-items-center rounded-[10px] border pf-mono fs-12", i === 0 ? "border-(--pf-accent) bg-(--pf-accent) text-(--pf-on-accent)" : "border-(--pf-border) bg-(--pf-bg)")}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 rounded-[10px] border border-(--pf-border) bg-(--pf-bg) px-3.5 py-2.5">
              <span className={cn(mono, "block fs-10 text-(--pf-muted) uppercase")}>{stepKind(i, steps.length)}</span>
              <span className="block truncate fs-14">{s}</span>
            </span>
          </li>
        ))}
      </ol>
    </figure>
  )
}

/** Horizontal chip chain for compact case-study rows. */
function Chain({ steps }: { steps: string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-1.5" aria-label="Workflow steps">
      {steps.map((s, i) => (
        <li key={i} className="flex items-center gap-1.5">
          <span className={cn("rounded-md border px-2 py-1 fs-12", i === 0 ? "border-(--pf-accent) text-(--pf-accent)" : "border-(--pf-border) text-(--pf-muted)")}>{s}</span>
          {i < steps.length - 1 && <ArrowRight className="size-3 text-(--pf-muted)" aria-hidden />}
        </li>
      ))}
    </ol>
  )
}

function Shell({ children }: { children: ReactNode }) {
  const { portfolio, route } = useSite()
  const { profile } = portfolio.content
  const nav = useNav()
  const [open, setOpen] = useState(false)
  return (
    <>
      {portfolio.design.backgroundDetail && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(1000px,140cqi)] [background-image:radial-gradient(var(--pf-border)_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black_30%,transparent)]" />
      )}
      <header className="sticky top-0 z-30 border-b border-(--pf-border) bg-(--pf-bg)/80 backdrop-blur-md">
        <div className={cn(wrap, "flex h-16 items-center justify-between gap-6")}>
          <SiteLink to={{ page: "home" }} className="flex min-w-0 items-center gap-2.5">
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg border border-(--pf-border) bg-(--pf-surface) pf-mono fs-11 text-(--pf-accent)">{initials(profile.name)}</span>
            <span className="truncate fs-15 font-semibold">{profile.name || "Your name"}</span>
          </SiteLink>
          <nav aria-label="Main" className="hidden items-center gap-6 @4xl:flex">
            {nav.map((item) => (
              <SiteLink key={item.page} to={{ page: item.page }} aria-current={route.page === item.page ? "page" : undefined} className={cn(mono, "text-(--pf-muted) transition-colors hover:text-(--pf-text) aria-[current=page]:text-(--pf-accent)")}>
                /{item.label.toLowerCase()}
              </SiteLink>
            ))}
          </nav>
          <SiteLink to={{ page: "contact" }} className={cn(outline, "hidden h-9 @4xl:inline-flex")}>{profile.primaryCta || "Get in touch"}</SiteLink>
          <button type="button" className="grid size-10 place-items-center @4xl:hidden" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
        {open && (
          <nav aria-label="Mobile" className="border-t border-(--pf-border) @4xl:hidden">
            <div className={cn(wrap, "grid gap-1 py-3")}>
              {nav.map((item) => <SiteLink key={item.page} to={{ page: item.page }} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 pf-mono fs-16 hover:bg-(--pf-surface)">/{item.label.toLowerCase()}</SiteLink>)}
            </div>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="mt-24 border-t border-(--pf-border)">
        <div className={cn(wrap, "flex flex-col gap-5 py-10 @3xl:flex-row @3xl:items-center @3xl:justify-between")}>
          <p className={cn(mono, "text-(--pf-muted)")}>© <CurrentYear /> {profile.name} · {profile.location}</p>
          <SocialLinks className="fs-14" />
        </div>
      </footer>
    </>
  )
}

function Head({ id, eyebrow, title, intro, action }: { id: string; eyebrow: string; title: string; intro?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        {eyebrow && <p className={cn(mono, "text-(--pf-accent) lowercase")}>{"// "}<Editable path={headingPath(id, "eyebrow")} value={eyebrow} /></p>}
        <h2 id={`h-${id}`} className="mt-3 pf-heading fs-[clamp(1.85rem,3.8cqi,3rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance"><Editable path={headingPath(id, "title")} value={title} /></h2>
        {intro && <p className="mt-3 text-(--pf-muted)"><Editable path={headingPath(id, "intro")} value={intro} multiline /></p>}
      </div>
      {action}
    </div>
  )
}

function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className={cn("scroll-mt-20 py-20 @4xl:py-24", className)}>
      <div className={wrap}>{children}</div>
    </section>
  )
}

function Hero() {
  const { profile, process, projects } = useContent()
  const sample = projects.find((p) => p.featured && p.highlights.length >= 3) ?? projects.find((p) => p.highlights.length >= 3)
  const steps = sample?.highlights ?? process.map((s) => s.title)
  return (
    <section className={cn(wrap, "grid items-center gap-14 pt-16 pb-20 @5xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @5xl:pt-24")}>
      <Reveal className="min-w-0">
        <AvailabilityDot className={cn(mono, "rounded-full border border-(--pf-border) bg-(--pf-surface) px-3 py-1.5 text-(--pf-muted)")} />
        <h1 className="mt-7 pf-heading fs-[clamp(2.5rem,5.6cqi,4.5rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance"><Editable path="profile.headline" value={profile.headline} placeholder="Your professional headline" /></h1>
        {profile.intro && <p className="mt-6 max-w-[52ch] fs-18 text-(--pf-muted)"><Editable path="profile.intro" value={profile.intro} multiline /></p>}
        <div className="mt-8 flex flex-wrap gap-3">
          <SiteLink to={{ page: "contact" }} className={primary}><Editable path="profile.primaryCta" value={profile.primaryCta} placeholder="Get in touch" /> <ArrowRight className="size-4" aria-hidden /></SiteLink>
          <SiteLink to={{ page: "work" }} className={outline}><Editable path="profile.secondaryCta" value={profile.secondaryCta} placeholder="See case studies" /></SiteLink>
        </div>
        {profile.trust.length > 0 && <ul className={cn(mono, "mt-10 flex flex-wrap gap-x-6 gap-y-2 text-(--pf-muted)")}>{profile.trust.map((t) => <li key={t} className="flex items-center gap-2"><span className="text-(--pf-accent)">✓</span>{t}</li>)}</ul>}
      </Reveal>
      <Reveal delay={0.1} className="min-w-0">
        {steps.length > 0 ? <Flow steps={steps.slice(0, 6)} title={sample?.title ?? "How I work"} className="shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)]" /> : profile.photo && <MediaView media={profile.photo} ratio="4/5" className={panel} />}
      </Reveal>
    </section>
  )
}

function Stats() {
  const { stats } = useContent()
  return (
    <Section id="stats" className="py-12 @4xl:py-14">
      <h2 id="h-stats" className="sr-only">Metrics</h2>
      <dl className="grid gap-4 @3xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.id} className={cn(panel, "p-6")}>
            <dt className={cn(mono, "flex items-center justify-between gap-2 text-(--pf-muted)")}>{s.label}{s.sample && <SampleTag />}</dt>
            <dd className="mt-4 pf-heading fs-[clamp(2rem,4cqi,3rem)] leading-none font-semibold tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>
      <SampleNote show={stats.some((s) => s.sample)} className="mt-4" />
    </Section>
  )
}

function CaseRow({ project, index }: { project: Project; index: number }) {
  return (
    <Reveal as="article">
      <SiteLink to={{ page: "project", slug: project.slug }} className={cn(panel, "group grid gap-6 p-6 transition-colors hover:border-(--pf-accent) @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl:gap-10 @4xl:p-8")}>
        <div>
          <p className={cn(mono, "flex flex-wrap items-center gap-3 text-(--pf-muted)")}><span className="text-(--pf-accent)">#{String(index + 1).padStart(2, "0")}</span>{project.category}{project.sample && <SampleTag />}</p>
          <h3 className="mt-3 pf-heading fs-[clamp(1.4rem,2.4cqi,1.85rem)] leading-tight font-semibold tracking-tight group-hover:text-(--pf-accent)">{project.title}</h3>
          {project.summary && <p className="mt-2 fs-15 text-(--pf-muted)">{project.summary}</p>}
          <span className="mt-5 inline-flex items-center gap-1.5 fs-14 font-medium">Read case study <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden /></span>
        </div>
        <div className="space-y-5">
          {project.highlights.length > 0 && <Chain steps={project.highlights} />}
          {project.results.length > 0 && (
            <dl className="grid grid-cols-2 gap-3 @3xl:grid-cols-3">
              {project.results.map((r) => <div key={r.id} className="rounded-lg border border-(--pf-border) bg-(--pf-bg) p-3"><dd className="pf-heading fs-20 font-semibold text-(--pf-accent)">{r.value}</dd><dt className="mt-1 fs-12 leading-snug text-(--pf-muted)">{r.label}</dt></div>)}
            </dl>
          )}
          {!project.highlights.length && !project.results.length && <ProjectCover project={project} ratio="16/9" className="rounded-lg" />}
        </div>
      </SiteLink>
    </Reveal>
  )
}

function CaseCard({ project }: { project: Project }) {
  return (
    <Reveal as="article" className="group h-full">
      <SiteLink to={{ page: "project", slug: project.slug }} className={cn(panel, "flex h-full flex-col overflow-hidden transition-colors hover:border-(--pf-accent)")}>
        <ProjectCover project={project} ratio="16/9" className="border-b border-(--pf-border)" imgClassName="opacity-90 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100" />
        <div className="flex flex-1 flex-col gap-4 p-6">
          <p className={cn(mono, "flex items-center gap-2 text-(--pf-muted)")}>{project.category}{project.sample && <SampleTag />}</p>
          <h3 className="pf-heading fs-21 font-semibold tracking-tight group-hover:text-(--pf-accent)">{project.title}</h3>
          {project.highlights.length > 0 && <Chain steps={project.highlights.slice(0, 4)} />}
        </div>
      </SiteLink>
    </Reveal>
  )
}

function Cases({ projects }: { projects: Project[] }) {
  const { portfolio } = useSite()
  if (portfolio.design.projectLayout === "grid") return <div className="grid gap-5 @3xl:grid-cols-2">{projects.map((p) => <CaseCard key={p.id} project={p} />)}</div>
  return <div className="space-y-4">{projects.map((p, i) => <CaseRow key={p.id} project={p} index={i} />)}</div>
}

function Projects({ variant }: SectionProps) {
  const h = useHeading("projects", { eyebrow: "Case studies", title: "Systems running in production" })
  const featured = useFeatured(variant === "home" ? 3 : undefined)
  return (
    <Section id="projects">
      <Head id="projects" {...h} action={<SiteLink to={{ page: "work" }} className={outline}>All case studies <ArrowRight className="size-4" aria-hidden /></SiteLink>} />
      <div className="mt-12"><Cases projects={featured} /></div>
    </Section>
  )
}

/** Tools as an integration grid with monogram tiles (no third-party logos needed). */
function Skills() {
  const { skills } = useContent()
  const h = useHeading("skills", { eyebrow: "Stack", title: "Platforms and integrations I work with" })
  return (
    <Section id="skills">
      <Head id="skills" {...h} />
      <div className="mt-12 space-y-10">
        {skills.filter((g) => g.items.length).map((g) => (
          <div key={g.id}>
            <h3 className={cn(mono, "text-(--pf-muted)")}>{g.name}</h3>
            <ul className="mt-4 grid grid-cols-2 gap-3 @2xl:grid-cols-3 @4xl:grid-cols-4 @6xl:grid-cols-6">
              {g.items.map((x) => (
                <li key={x} className={cn(panel, "flex items-center gap-3 p-3 transition-colors hover:border-(--pf-accent)")}>
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-(--pf-soft) pf-mono fs-12 text-(--pf-accent)">{x.replace(/[^A-Za-z0-9]/g, "").slice(0, 2)}</span>
                  <span className="min-w-0 truncate fs-14">{x}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Services({ variant }: SectionProps) {
  const { services } = useContent()
  const h = useHeading("services", { eyebrow: "Services", title: "From one workflow to a whole operations layer" })
  return (
    <Section id="services">
      <Head id="services" {...h} />
      <div className="mt-12 grid gap-4 @3xl:grid-cols-2">
        {services.map((s) => (
          <Reveal as="article" key={s.id} className={cn(panel, "flex flex-col p-6")}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="pf-heading fs-20 font-semibold tracking-tight">{s.title}</h3>
              {s.price && <span className={cn(mono, "shrink-0 rounded-md border border-(--pf-border) px-2 py-1 text-(--pf-accent)")}>{s.price}</span>}
            </div>
            <p className="mt-2 fs-15 text-(--pf-muted)">{s.summary}</p>
            {s.deliverables.length > 0 && (
              <ul className="mt-5 space-y-1.5 fs-14">
                {(variant === "home" ? s.deliverables.slice(0, 4) : s.deliverables).map((d) => <li key={d} className="flex gap-2.5"><span className="pf-mono text-(--pf-accent)">[x]</span>{d}</li>)}
              </ul>
            )}
            <p className={cn(mono, "mt-auto flex items-center justify-between gap-2 pt-5 text-(--pf-muted)")}><span>{s.turnaround}</span>{s.sample && <SampleTag />}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function Process() {
  const { process } = useContent()
  const h = useHeading("process", { eyebrow: "Process", title: "Measured before it's automated" })
  return (
    <Section id="process">
      <Head id="process" {...h} />
      <ol className="mt-12 grid gap-4 @3xl:grid-cols-2 @5xl:grid-cols-4">
        {process.map((s, i) => (
          <li key={s.id} className="relative">
            <div className={cn(panel, "h-full p-6")}>
              <span className={cn(mono, "text-(--pf-accent)")}>{String(i + 1).padStart(2, "0")} / {s.title.toLowerCase()}</span>
              <p className="mt-4 fs-15 text-(--pf-muted)">{s.description}</p>
            </div>
            {i < process.length - 1 && <ArrowRight className="absolute top-1/2 -right-3.5 z-10 hidden size-4 -translate-y-1/2 text-(--pf-muted) @5xl:block" aria-hidden />}
            {i < process.length - 1 && <ArrowDown className="mx-auto my-1 size-4 text-(--pf-muted) @3xl:hidden" aria-hidden />}
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Testimonials() {
  const { testimonials } = useContent()
  const h = useHeading("testimonials", { eyebrow: "Feedback", title: "From the teams using the systems" })
  return (
    <Section id="testimonials">
      <Head id="testimonials" {...h} />
      <div className="mt-12 grid gap-4 @3xl:grid-cols-3">
        {testimonials.map((t) => (
          <figure key={t.id} className={cn(panel, "flex flex-col border-l-2 border-l-(--pf-accent) p-6")}>
            <blockquote className="flex-1 fs-16 leading-relaxed">“{t.quote}”</blockquote>
            <figcaption className={cn(mono, "mt-5 flex items-center justify-between gap-2 text-(--pf-muted)")}><span>{t.author} · {t.role}</span>{t.sample && <SampleTag />}</figcaption>
          </figure>
        ))}
      </div>
      <SampleNote show={testimonials.some((t) => t.sample)} className="mt-5" />
    </Section>
  )
}

function About({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("about", { eyebrow: "About", title: "Process first, tools second." })
  const paras = paragraphs(profile.bio || profile.intro)
  return (
    <Section id="about">
      <div className="grid items-start gap-12 @4xl:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        {profile.photo && <MediaView media={profile.photo} ratio="4/5" className={cn(panel, "max-w-sm")} />}
        <div>
          <Head id="about" {...h} />
          <div className="mt-6 space-y-4 fs-17 text-(--pf-muted)">{(variant === "home" ? paras.slice(0, 2) : paras).map((p, i) => <p key={i} className={i === 0 ? "text-(--pf-text)" : undefined}>{p}</p>)}</div>
          {variant === "home" && <SiteLink to={{ page: "about" }} className={cn(outline, "mt-6")}>More about me</SiteLink>}
        </div>
      </div>
    </Section>
  )
}

function ExperienceSection() {
  const { experience } = useContent()
  const h = useHeading("experience", { eyebrow: "Experience", title: "Background" })
  return (
    <Section id="experience">
      <Head id="experience" {...h} />
      <ul className={cn(panel, "mt-10 divide-y divide-(--pf-border)")}>
        {experience.map((e) => (
          <li key={e.id} className="grid gap-1 p-5 @3xl:grid-cols-[160px_minmax(0,1fr)_minmax(0,1fr)] @3xl:gap-6">
            <span className={cn(mono, "text-(--pf-muted)")}>{e.period}</span>
            <span className="font-medium">{e.title} <span className="text-(--pf-muted)">@ {e.org}</span></span>
            <span className="flex items-start justify-between gap-2 fs-15 text-(--pf-muted)">{e.summary}{e.sample && <SampleTag />}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function FaqSection() {
  const h = useHeading("faq", { eyebrow: "FAQ", title: "Common questions" })
  return (
    <Section id="faq">
      <Head id="faq" {...h} />
      <FaqList className="mt-10 grid gap-3 @4xl:grid-cols-2" itemClassName={cn(panel, "p-5")} questionClassName="fs-16 font-medium" answerClassName="fs-15" />
    </Section>
  )
}

function Contact({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("contact", { eyebrow: "Contact", title: "Describe the process. I'll map the automation.", intro: "What happens today, which tools are involved, and roughly how often. That's enough to start." })
  const input = "w-full rounded-lg border border-(--pf-border) bg-(--pf-bg) px-3.5 py-2.5 fs-15 outline-none focus:border-(--pf-accent)"
  return (
    <Section id="contact">
      <div className={cn(panel, "grid gap-10 p-6 @3xl:p-10 @5xl:grid-cols-2", variant === "home" && "bg-[linear-gradient(135deg,var(--pf-soft),var(--pf-surface)_60%)]")}>
        <div>
          <Head id="contact" {...h} />
          <ul className={cn(mono, "mt-8 space-y-2 text-(--pf-muted)")}>
            {profile.email && <li>email: <a href={`mailto:${profile.email}`} className="text-(--pf-text) hover:text-(--pf-accent)">{profile.email}</a></li>}
            {profile.bookingUrl && <li>call: <a href={profile.bookingUrl} target="_blank" rel="noopener noreferrer" className="text-(--pf-text) hover:text-(--pf-accent)">book a time</a></li>}
            <li>status: <AvailabilityDot className="text-(--pf-text)" /></li>
          </ul>
        </div>
        <ContactForm classes={{ label: cn(mono, "text-(--pf-muted)"), input, button: primary }} />
      </div>
    </Section>
  )
}

function PageHeader({ page }: { page: Exclude<PageId, "home"> }) {
  if (page === "contact") return null
  const title = { work: "Case studies", about: "About", services: "Services" }[page]
  return (
    <header className={cn(wrap, "pt-16 pb-2 @4xl:pt-20")}>
      <p className={cn(mono, "text-(--pf-accent)")}>~/{page}</p>
      <h1 className="mt-3 pf-heading fs-[clamp(2.5rem,6cqi,4.75rem)] leading-none font-semibold tracking-[-0.045em]">{title}</h1>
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
        <div role="group" aria-label="Filter by category" className="mb-8 flex flex-wrap gap-2">
          {[null, ...cats].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className={cn(mono, "rounded-md border border-(--pf-border) px-3 py-1.5 text-(--pf-muted) transition-colors hover:text-(--pf-text) aria-pressed:border-(--pf-accent) aria-pressed:text-(--pf-accent)")}>{c?.toLowerCase() ?? "all"}</button>
          ))}
        </div>
      )}
      <Cases projects={list} />
    </section>
  )
}

function ProjectDetail({ project }: { project: Project }) {
  const { projects } = useContent()
  const { next } = neighbours(projects, project.slug)
  const story: [string, string][] = ([["problem", project.challenge], ["solution", project.approach], ["result", project.outcome]] as [string, string][]).filter(([, v]) => v)
  return (
    <article className={cn(wrap, "py-12")}>
      <SiteLink to={{ page: "work" }} className={cn(mono, "inline-flex items-center gap-1.5 text-(--pf-muted) hover:text-(--pf-text)")}><ArrowLeft className="size-3.5" aria-hidden /> ~/work</SiteLink>
      <div className="mt-8 grid gap-12 @5xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="min-w-0">
          <p className={cn(mono, "flex flex-wrap items-center gap-3 text-(--pf-muted)")}>{[project.category, project.client, project.year].filter(Boolean).join(" · ")}{project.sample && <SampleTag />}</p>
          <h1 className="mt-3 pf-heading fs-[clamp(2.25rem,5cqi,3.75rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance">{project.title}</h1>
          {project.summary && <p className="mt-4 fs-18 text-(--pf-muted)">{project.summary}</p>}
          {project.results.length > 0 && (
            <dl className="mt-8 grid gap-3 @3xl:grid-cols-3">
              {project.results.map((r) => <div key={r.id} className={cn(panel, "p-4")}><dd className="pf-heading fs-24 font-semibold text-(--pf-accent)">{r.value}</dd><dt className="mt-1 fs-13 text-(--pf-muted)">{r.label}</dt></div>)}
            </dl>
          )}
          <div className="mt-12 space-y-10">
            {story.map(([k, v]) => (
              <section key={k}>
                <h2 className={cn(mono, "text-(--pf-accent)")}>{"// "}{k}</h2>
                <div className="mt-3 space-y-4 fs-17 leading-relaxed">{paragraphs(v).map((p, i) => <p key={i}>{p}</p>)}</div>
              </section>
            ))}
          </div>
          {project.tags.length > 0 && <ul className="mt-10 flex flex-wrap gap-2">{project.tags.map((t) => <li key={t} className={cn(mono, "rounded-md border border-(--pf-border) px-2 py-1 text-(--pf-muted)")}>{t}</li>)}</ul>}
        </div>
        <aside className="space-y-5 @5xl:sticky @5xl:top-24 @5xl:self-start">
          <Flow steps={project.highlights} title={`${project.slug}.flow`} />
          {project.cover && <MediaView media={project.cover} ratio={project.cover.kind === "image" ? "3/2" : undefined} className={panel} />}
          {project.links.map((l) => <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className={cn(outline, "w-full justify-between")}>{l.label} <ArrowUpRight className="size-4" aria-hidden /></a>)}
        </aside>
      </div>
      {project.gallery.length > 0 && <div className="mt-14 grid gap-4 @3xl:grid-cols-2">{project.gallery.map((m, i) => <MediaView key={i} media={m} ratio={m.kind === "image" ? "16/9" : undefined} className={panel} />)}</div>}
      {next && next.id !== project.id && (
        <SiteLink to={{ page: "project", slug: next.slug }} className={cn(panel, "group mt-16 flex items-center justify-between gap-4 p-6 hover:border-(--pf-accent)")}>
          <span><span className={cn(mono, "text-(--pf-muted)")}>next →</span><span className="mt-1 block pf-heading fs-21 font-semibold group-hover:text-(--pf-accent)">{next.title}</span></span>
          <ArrowRight className="size-5 shrink-0" aria-hidden />
        </SiteLink>
      )}
    </article>
  )
}

export const automatex: TemplateDefinition = {
  kit: { Section, Head: Head, primary: primary, secondary: outline, card: panel },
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
