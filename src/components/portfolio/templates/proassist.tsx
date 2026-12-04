"use client"

import { useState, type ReactNode } from "react"
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Briefcase, Calculator, CalendarDays, Check, ClipboardList, FileText,
  GraduationCap, Headphones, Mail, Menu, Quote, Search, Sparkles, Users, X, type LucideIcon,
} from "lucide-react"
import { CurrentYear } from "@/components/marketing/current-year"
import type { PageId, Project } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { AvailabilityDot, ContactForm, FaqList, Reveal, SampleNote, SampleTag, SocialLinks } from "../site/bits"
import { SiteLink, useSite } from "../site/context"
import { Editable, headingPath } from "../site/editable"
import { MediaView, ProjectCover } from "../site/media"
import { categories, firstName, neighbours, paragraphs, useContent, useFeatured, useHeading, useNav } from "../site/use-content"
import type { SectionProps, TemplateDefinition } from "./types"

// ProAssist: warm and trustworthy for service professionals. Friendly serif
// headings, clear service cards, a visible process and a booking-first contact.

const wrap = "mx-auto w-full max-w-[1200px] px-5 @2xl:px-8"
const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-(--pf-radius-btn) px-6 fs-15 font-semibold transition-[background-color,color,opacity]"
const primary = cn(btn, "bg-(--pf-accent) text-(--pf-on-accent) hover:opacity-90")
const soft = cn(btn, "bg-(--pf-surface) ring-1 ring-(--pf-border) hover:ring-(--pf-accent)")
const card = "rounded-(--pf-radius) bg-(--pf-surface) ring-1 ring-(--pf-border)"
const kicker = "fs-14 font-semibold text-(--pf-accent)"

/** Service icon picked from the service's own words, so nothing is hardcoded to one profession. */
const iconRules: [RegExp, LucideIcon][] = [
  [/inbox|email|mail/i, Mail],
  [/calendar|schedul|travel|meeting/i, CalendarDays],
  [/client|onboard|people|hr|recruit/i, Users],
  [/research|report|analysis|data/i, Search],
  [/support|customer|help ?desk/i, Headphones],
  [/book|financ|account|invoice|tax/i, Calculator],
  [/project|operation|process|clean/i, ClipboardList],
  [/document|writing|content|copy/i, FileText],
  [/consult|strategy|advis/i, Briefcase],
]
const iconFor = (title: string) => iconRules.find(([re]) => re.test(title))?.[1] ?? Sparkles

function useCta() {
  const { profile } = useContent()
  return { label: profile.primaryCta || "Get in touch", booking: profile.bookingUrl }
}

function CtaButton({ className }: { className?: string }) {
  const { label, booking } = useCta()
  return booking ? (
    <a href={booking} target="_blank" rel="noopener noreferrer" className={cn(primary, className)}>{label} <ArrowUpRight className="size-4" aria-hidden /></a>
  ) : (
    <SiteLink to={{ page: "contact" }} className={cn(primary, className)}>{label} <ArrowRight className="size-4" aria-hidden /></SiteLink>
  )
}

function Shell({ children }: { children: ReactNode }) {
  const { portfolio, route } = useSite()
  const { profile } = portfolio.content
  const nav = useNav()
  const [open, setOpen] = useState(false)
  return (
    <>
      <header className="relative z-30">
        <div className={cn(wrap, "flex h-20 items-center justify-between gap-6")}>
          <SiteLink to={{ page: "home" }} className="truncate pf-heading fs-22 font-semibold">{profile.name || "Your name"}</SiteLink>
          <nav aria-label="Main" className="hidden items-center gap-1 rounded-full bg-(--pf-surface) p-1 ring-1 ring-(--pf-border) @4xl:flex">
            {[{ page: "home" as const, label: "Home" }, ...nav].map((item) => (
              <SiteLink key={item.page} to={{ page: item.page }} aria-current={route.page === item.page ? "page" : undefined}
                className="rounded-full px-4 py-2 fs-14 font-medium transition-colors hover:text-(--pf-accent) aria-[current=page]:bg-(--pf-accent) aria-[current=page]:text-(--pf-on-accent)">
                {item.label}
              </SiteLink>
            ))}
          </nav>
          <CtaButton className="hidden h-11 px-5 fs-14 @4xl:inline-flex" />
          <button type="button" className="grid size-11 place-items-center rounded-full bg-(--pf-surface) ring-1 ring-(--pf-border) @4xl:hidden" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
        {open && (
          <nav aria-label="Mobile" className={cn(wrap, "absolute inset-x-0 top-20 @4xl:hidden")}>
            <div className={cn(card, "space-y-1 p-3 shadow-xl")}>
              {[{ page: "home" as const, label: "Home" }, ...nav].map((item) => (
                <SiteLink key={item.page} to={{ page: item.page }} onClick={() => setOpen(false)} className="block rounded-(--pf-radius) px-4 py-3 fs-17 font-medium hover:bg-(--pf-soft)">{item.label}</SiteLink>
              ))}
              <CtaButton className="mt-2 w-full" />
            </div>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="mt-24 bg-(--pf-text) text-(--pf-bg)">
        <div className={cn(wrap, "grid gap-10 py-14 @3xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]")}>
          <div>
            <p className="pf-heading fs-[clamp(1.6rem,3cqi,2.25rem)] leading-tight">Let&apos;s make your week lighter.</p>
            <CtaButton className="mt-6" />
          </div>
          <div className="space-y-3 fs-15 opacity-80">
            {profile.email && <a href={`mailto:${profile.email}`} className="block hover:opacity-100">{profile.email}</a>}
            <p>{profile.location}</p>
            <SocialLinks />
          </div>
        </div>
        <p className={cn(wrap, "border-t border-current/15 py-5 fs-13 opacity-60")}>© <CurrentYear /> {profile.name}</p>
      </footer>
    </>
  )
}

function Head({ id, eyebrow, title, intro, center }: { id: string; eyebrow: string; title: string; intro?: string; center?: boolean }) {
  return (
    <div className={cn("max-w-2xl", center && "mx-auto text-center")}>
      {eyebrow && <p className={kicker}><Editable path={headingPath(id, "eyebrow")} value={eyebrow} /></p>}
      <h2 id={`h-${id}`} className="mt-3 pf-heading fs-[clamp(1.9rem,3.8cqi,3rem)] leading-[1.1] font-medium tracking-[-0.01em] text-balance"><Editable path={headingPath(id, "title")} value={title} /></h2>
      {intro && <p className="mt-4 fs-17 text-(--pf-muted)"><Editable path={headingPath(id, "intro")} value={intro} multiline /></p>}
    </div>
  )
}

function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className={cn("scroll-mt-6 py-20 @4xl:py-24", className)}>
      <div className={wrap}>{children}</div>
    </section>
  )
}

function Hero() {
  const { portfolio } = useSite()
  const { profile } = portfolio.content
  const words = (profile.headline || "Your professional headline").split(" ")
  const split = Math.max(1, words.length - 2)
  return (
    <section className={cn(wrap, "grid items-center gap-14 pt-8 pb-20 @5xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] @5xl:pt-14")}>
      <Reveal>
        <AvailabilityDot className="rounded-full bg-(--pf-surface) px-3.5 py-1.5 fs-13 font-medium ring-1 ring-(--pf-border)" />
        <p className="mt-7 pf-heading fs-22 text-(--pf-muted) italic">Hello, I&apos;m {firstName(profile.name) || "there"}.</p>
        <h1 className="mt-2 pf-heading fs-[clamp(2.4rem,5.2cqi,4.25rem)] leading-[1.06] font-medium tracking-[-0.02em] text-balance">
          {words.slice(0, split).join(" ")} <em className="text-(--pf-accent)">{words.slice(split).join(" ")}</em>
        </h1>
        {profile.intro && <p className="mt-6 max-w-[52ch] fs-18 text-(--pf-muted)"><Editable path="profile.intro" value={profile.intro} multiline /></p>}
        <div className="mt-8 flex flex-wrap gap-3">
          <CtaButton />
          <SiteLink to={{ page: "services" }} className={soft}><Editable path="profile.secondaryCta" value={profile.secondaryCta} placeholder="How I can help" /></SiteLink>
        </div>
      </Reveal>
      <Reveal delay={0.1} className="relative mx-auto w-full max-w-md">
        {portfolio.design.backgroundDetail && (
          <>
            <span aria-hidden className="absolute -top-6 -left-8 size-40 rounded-full bg-(--pf-soft)" />
            <span aria-hidden className="absolute -right-6 bottom-10 size-24 rounded-full bg-(--pf-accent) opacity-20" />
          </>
        )}
        <div className="relative overflow-hidden rounded-t-full rounded-b-(--pf-radius) bg-(--pf-soft)">
          {profile.photo ? <MediaView media={profile.photo} ratio="4/5" eager /> : <div className="aspect-[4/5]" />}
        </div>
        {profile.trust.length > 0 && (
          <ul className={cn(card, "relative -mt-16 mr-6 ml-auto w-fit max-w-[90%] space-y-2 p-5 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.25)] @5xl:-ml-12")}>
            {profile.trust.map((t) => <li key={t} className="flex gap-2.5 fs-14"><BadgeCheck className="mt-0.5 size-4.5 shrink-0 text-(--pf-accent)" aria-hidden />{t}</li>)}
          </ul>
        )}
      </Reveal>
    </section>
  )
}

function About({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("about", { eyebrow: "About me", title: "Organised, discreet and one step ahead." })
  const paras = paragraphs(profile.bio || profile.intro)
  return (
    <Section id="about" className="bg-(--pf-surface)">
      <div className="grid gap-12 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Head id="about" {...h} />
        <div className="space-y-5 fs-17 leading-relaxed text-(--pf-muted)">
          {(variant === "home" ? paras.slice(0, 2) : paras).map((p, i) => <p key={i} className={i === 0 ? "text-(--pf-text)" : undefined}>{p}</p>)}
          {variant === "home" && <SiteLink to={{ page: "about" }} className="inline-flex items-center gap-1.5 font-semibold text-(--pf-accent) hover:underline">More about me <ArrowRight className="size-4" aria-hidden /></SiteLink>}
          {variant === "page" && profile.photo && <MediaView media={profile.photo} ratio="4/3" className="mt-6 rounded-(--pf-radius)" />}
        </div>
      </div>
    </Section>
  )
}

function Services({ variant }: SectionProps) {
  const { services } = useContent()
  const h = useHeading("services", { eyebrow: "How I can help", title: "Support that fits around your business", intro: "Pick one area or combine several into a monthly plan." })
  return (
    <Section id="services">
      <Head id="services" {...h} center />
      <div className="mt-14 grid gap-5 @3xl:grid-cols-2">
        {services.map((s) => {
          const Icon = iconFor(s.title)
          return (
            <Reveal as="article" key={s.id} className={cn(card, "flex flex-col p-7 transition-shadow hover:shadow-[0_24px_48px_-28px_rgb(0_0_0/0.25)]")}>
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-12 place-items-center rounded-full bg-(--pf-soft) text-(--pf-accent)"><Icon className="size-5" aria-hidden /></span>
                {s.sample && <SampleTag />}
              </div>
              <h3 className="mt-5 pf-heading fs-22 font-medium">{s.title}</h3>
              <p className="mt-2 text-(--pf-muted)">{s.summary}</p>
              {s.deliverables.length > 0 && (
                <ul className="mt-5 grid gap-2 fs-15 @2xl:grid-cols-2">
                  {(variant === "home" ? s.deliverables.slice(0, 4) : s.deliverables).map((d) => <li key={d} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-(--pf-accent)" aria-hidden />{d}</li>)}
                </ul>
              )}
              {(s.price || s.turnaround) && (
                <p className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-(--pf-border) pt-4 fs-14">
                  <span className="font-semibold">{s.price}</span><span className="text-(--pf-muted)">{s.turnaround}</span>
                </p>
              )}
            </Reveal>
          )
        })}
      </div>
    </Section>
  )
}

function Process() {
  const { process } = useContent()
  const h = useHeading("process", { eyebrow: "Working together", title: "Simple from the very first call" })
  return (
    <Section id="process" className="bg-(--pf-surface)">
      <Head id="process" {...h} center />
      <ol className="mt-14 grid gap-6 @3xl:grid-cols-2 @5xl:grid-cols-4">
        {process.map((s, i) => (
          <li key={s.id} className="relative rounded-(--pf-radius) bg-(--pf-bg) p-6 ring-1 ring-(--pf-border)">
            <span className="grid h-14 w-11 place-items-center rounded-t-full rounded-b-md bg-(--pf-accent) pf-heading fs-20 text-(--pf-on-accent)">{i + 1}</span>
            <h3 className="mt-5 pf-heading fs-20 font-medium">{s.title}</h3>
            <p className="mt-2 fs-15 text-(--pf-muted)">{s.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Stats() {
  const { stats } = useContent()
  return (
    <Section id="stats" className="py-12">
      <h2 id="h-stats" className="sr-only">At a glance</h2>
      <dl className="grid gap-5 @3xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.id} className={cn(card, "p-6 text-center")}>
            <dd className="pf-heading fs-[clamp(2rem,4cqi,2.75rem)] leading-none text-(--pf-accent)">{s.value}</dd>
            <dt className="mt-2 fs-15 text-(--pf-muted)">{s.label}</dt>
            {s.sample && <SampleTag className="mt-3" />}
          </div>
        ))}
      </dl>
    </Section>
  )
}

function Testimonials() {
  const { testimonials } = useContent()
  const h = useHeading("testimonials", { eyebrow: "Kind words", title: "What clients say" })
  return (
    <Section id="testimonials">
      <Head id="testimonials" {...h} center />
      <div className="mt-14 grid gap-5 @3xl:grid-cols-2 @5xl:grid-cols-3">
        {testimonials.map((t) => (
          <Reveal as="article" key={t.id}>
            <figure className={cn(card, "flex h-full flex-col p-7")}>
              <Quote className="size-8 text-(--pf-accent)" aria-hidden />
              <blockquote className="mt-4 flex-1 pf-heading fs-19 leading-snug">{t.quote}</blockquote>
              <figcaption className="mt-6 flex items-center justify-between gap-3 fs-14">
                <span><span className="block font-semibold">{t.author}</span><span className="text-(--pf-muted)">{t.role}</span></span>
                {t.sample && <SampleTag />}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
      <SampleNote show={testimonials.some((t) => t.sample)} className="mt-6 text-center" />
    </Section>
  )
}

function ExperienceSection() {
  const { experience } = useContent()
  const h = useHeading("experience", { eyebrow: "Background", title: "Experience & qualifications" })
  const work = experience.filter((e) => e.kind === "work")
  const creds = experience.filter((e) => e.kind !== "work")
  return (
    <Section id="experience">
      <div className="grid gap-12 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <Head id="experience" {...h} />
          {creds.length > 0 && (
            <ul className="mt-8 space-y-3">
              {creds.map((c) => (
                <li key={c.id} className={cn(card, "flex items-center gap-4 p-4")}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--pf-soft) text-(--pf-accent)">{c.kind === "education" ? <GraduationCap className="size-5" aria-hidden /> : <BadgeCheck className="size-5" aria-hidden />}</span>
                  <span className="min-w-0 fs-15"><span className="block font-semibold">{c.title}</span><span className="text-(--pf-muted)">{[c.org, c.period].filter(Boolean).join(" · ")}</span></span>
                  {c.sample && <SampleTag className="ml-auto" />}
                </li>
              ))}
            </ul>
          )}
        </div>
        <ol className="relative space-y-8 border-l-2 border-(--pf-border) pl-8">
          {work.map((e) => (
            <li key={e.id} className="relative">
              <span aria-hidden className="absolute top-1.5 -left-[41px] size-4 rounded-full border-4 border-(--pf-bg) bg-(--pf-accent)" />
              <p className="fs-13 font-semibold text-(--pf-accent)">{e.period}</p>
              <h3 className="mt-1 pf-heading fs-20 font-medium">{e.title}</h3>
              <p className="flex flex-wrap items-center gap-2 text-(--pf-muted)">{e.org}{e.sample && <SampleTag />}</p>
              {e.summary && <p className="mt-2 fs-15">{e.summary}</p>}
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}

function Skills() {
  const { skills } = useContent()
  const h = useHeading("skills", { eyebrow: "Skills & tools", title: "Comfortable in the tools you already use" })
  return (
    <Section id="skills">
      <Head id="skills" {...h} center />
      <div className="mt-12 space-y-6">
        {skills.filter((g) => g.items.length).map((g) => (
          <div key={g.id} className="text-center">
            <h3 className="fs-14 font-semibold text-(--pf-muted)">{g.name}</h3>
            <ul className="mt-3 flex flex-wrap justify-center gap-2">{g.items.map((x) => <li key={x} className="rounded-full bg-(--pf-surface) px-4 py-2 fs-15 ring-1 ring-(--pf-border)">{x}</li>)}</ul>
          </div>
        ))}
      </div>
    </Section>
  )
}

function FaqSection() {
  const h = useHeading("faq", { eyebrow: "FAQ", title: "Questions people ask before we start" })
  return (
    <Section id="faq">
      <Head id="faq" {...h} center />
      <FaqList className="mx-auto mt-12 max-w-3xl space-y-3" itemClassName={cn(card, "p-5")} questionClassName="pf-heading fs-18 font-medium" answerClassName="fs-15" />
    </Section>
  )
}

function Contact({ variant }: SectionProps) {
  const { profile } = useContent()
  const { booking } = useCta()
  const h = useHeading("contact", { eyebrow: "Get in touch", title: "Tell me what's taking up your time", intro: "A short note is enough. I'll reply within one working day with how I can help." })
  const input = "w-full rounded-[12px] bg-(--pf-bg) px-4 py-3 fs-15 ring-1 ring-(--pf-border) outline-none focus:ring-2 focus:ring-(--pf-accent)"
  return (
    <Section id="contact" className={variant === "home" ? "bg-(--pf-surface)" : ""}>
      <div className="grid overflow-hidden rounded-[calc(var(--pf-radius)*1.3)] ring-1 ring-(--pf-border) @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="bg-(--pf-accent) p-8 text-(--pf-on-accent) @3xl:p-10">
          <p className="fs-14 font-semibold opacity-80"><Editable path={headingPath("contact", "eyebrow")} value={h.eyebrow} /></p>
          <h2 id="h-contact" className="mt-3 pf-heading fs-[clamp(1.8rem,3.4cqi,2.5rem)] leading-tight font-medium"><Editable path={headingPath("contact", "title")} value={h.title} /></h2>
          {h.intro && <p className="mt-4 opacity-85"><Editable path={headingPath("contact", "intro")} value={h.intro} multiline /></p>}
          <ul className="mt-8 space-y-3 fs-15">
            {booking && <li><a href={booking} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold underline underline-offset-4"><CalendarDays className="size-4" aria-hidden /> Book a free call</a></li>}
            {profile.email && <li><a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 underline underline-offset-4"><Mail className="size-4" aria-hidden /> {profile.email}</a></li>}
            {profile.location && <li className="opacity-85">{profile.location}</li>}
          </ul>
        </div>
        <div className="bg-(--pf-surface) p-8 @3xl:p-10">
          <ContactForm classes={{ label: "fs-14 font-medium", input, button: primary }} />
        </div>
      </div>
    </Section>
  )
}

function CaseCard({ project }: { project: Project }) {
  return (
    <Reveal as="article" className="group h-full">
      <SiteLink to={{ page: "project", slug: project.slug }} className={cn(card, "flex h-full flex-col overflow-hidden transition-shadow hover:shadow-[0_24px_48px_-28px_rgb(0_0_0/0.3)]")}>
        <ProjectCover project={project} ratio="16/9" imgClassName="transition-transform duration-500 group-hover:scale-[1.03]" />
        <div className="flex flex-1 flex-col p-6">
          <p className="flex flex-wrap items-center gap-2 fs-13 font-semibold text-(--pf-accent)">{project.category}{project.sample && <SampleTag />}</p>
          <h3 className="mt-2 pf-heading fs-21 font-medium group-hover:text-(--pf-accent)">{project.title}</h3>
          {project.summary && <p className="mt-2 fs-15 text-(--pf-muted)">{project.summary}</p>}
          {project.results[0] && <p className="mt-4 w-fit rounded-full bg-(--pf-soft) px-3 py-1 fs-13 font-semibold text-(--pf-accent)">{project.results[0].value} · {project.results[0].label}</p>}
          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 fs-14 font-semibold">Read the story <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
        </div>
      </SiteLink>
    </Reveal>
  )
}

function CaseRow({ project }: { project: Project }) {
  return (
    <li>
      <SiteLink to={{ page: "project", slug: project.slug }} className={cn(card, "group grid items-center gap-5 p-4 @3xl:grid-cols-[200px_minmax(0,1fr)_auto]")}>
        <ProjectCover project={project} ratio="4/3" className="rounded-[calc(var(--pf-radius)*0.7)]" />
        <span><span className="block pf-heading fs-20 font-medium group-hover:text-(--pf-accent)">{project.title}</span><span className="mt-1 block fs-15 text-(--pf-muted)">{project.summary}</span></span>
        <ArrowRight className="hidden size-5 @3xl:block" aria-hidden />
      </SiteLink>
    </li>
  )
}

function Cases({ projects }: { projects: Project[] }) {
  const { portfolio } = useSite()
  if (portfolio.design.projectLayout === "list") return <ul className="space-y-4">{projects.map((p) => <CaseRow key={p.id} project={p} />)}</ul>
  return <div className="grid gap-5 @3xl:grid-cols-2 @5xl:grid-cols-3">{projects.map((p) => <CaseCard key={p.id} project={p} />)}</div>
}

function Projects({ variant }: SectionProps) {
  const h = useHeading("projects", { eyebrow: "Client stories", title: "A few things I've helped with" })
  const featured = useFeatured(variant === "home" ? 3 : undefined)
  return (
    <Section id="projects">
      <Head id="projects" {...h} center />
      <div className="mt-14"><Cases projects={featured} /></div>
      {variant === "home" && <div className="mt-10 text-center"><SiteLink to={{ page: "work" }} className={soft}>See all client stories</SiteLink></div>}
    </Section>
  )
}

const pageCopy: Record<Exclude<PageId, "home">, [string, string]> = {
  work: ["Client stories", "Real problems, calmly solved"],
  about: ["About me", "The person behind the inbox"],
  services: ["Services", "How I can help"],
  contact: ["", ""],
}

function PageHeader({ page }: { page: Exclude<PageId, "home"> }) {
  if (page === "contact") return null
  const [eyebrow, title] = pageCopy[page]
  return (
    <header className={cn(wrap, "pt-10 pb-4 text-center @4xl:pt-16")}>
      <p className={kicker}>{eyebrow}</p>
      <h1 className="mx-auto mt-3 max-w-3xl pf-heading fs-[clamp(2.4rem,5.4cqi,4rem)] leading-[1.06] font-medium tracking-[-0.02em]">{title}</h1>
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
        <div role="group" aria-label="Filter by type" className="mb-10 flex flex-wrap justify-center gap-2">
          {[null, ...cats].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className="rounded-full bg-(--pf-surface) px-4 py-2 fs-14 font-medium ring-1 ring-(--pf-border) transition-colors aria-pressed:bg-(--pf-accent) aria-pressed:text-(--pf-on-accent) aria-pressed:ring-(--pf-accent)">{c ?? "All"}</button>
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
  const story: [string, string, LucideIcon][] = ([["The situation", project.challenge, ClipboardList], ["What I did", project.approach, Sparkles], ["The result", project.outcome, BadgeCheck]] as [string, string, LucideIcon][]).filter(([, v]) => v)
  return (
    <article className={cn(wrap, "py-10")}>
      <SiteLink to={{ page: "work" }} className="inline-flex items-center gap-1.5 fs-14 font-medium text-(--pf-muted) hover:text-(--pf-text)"><ArrowLeft className="size-4" aria-hidden /> All client stories</SiteLink>
      <header className="mx-auto mt-8 max-w-3xl text-center">
        <p className={cn(kicker, "flex flex-wrap items-center justify-center gap-2")}>{[project.category, project.client].filter(Boolean).join(" · ")}{project.sample && <SampleTag />}</p>
        <h1 className="mt-3 pf-heading fs-[clamp(2.25rem,5cqi,3.75rem)] leading-[1.08] font-medium tracking-[-0.02em] text-balance">{project.title}</h1>
        {project.summary && <p className="mt-4 fs-18 text-(--pf-muted)">{project.summary}</p>}
      </header>
      {project.cover && <MediaView media={project.cover} ratio={project.cover.kind === "image" ? "21/9" : undefined} className="mt-10 rounded-(--pf-radius)" eager />}
      {project.results.length > 0 && (
        <dl className="mt-8 grid gap-4 @3xl:grid-cols-3">
          {project.results.map((r) => <div key={r.id} className={cn(card, "p-5 text-center")}><dd className="pf-heading fs-28 text-(--pf-accent)">{r.value}</dd><dt className="mt-1 fs-14 text-(--pf-muted)">{r.label}</dt></div>)}
        </dl>
      )}
      <div className="mx-auto mt-14 max-w-3xl space-y-10">
        {story.map(([k, v, Icon]) => (
          <section key={k} className="flex gap-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--pf-soft) text-(--pf-accent)"><Icon className="size-5" aria-hidden /></span>
            <div>
              <h2 className="pf-heading fs-22 font-medium">{k}</h2>
              <div className="mt-2 space-y-3 fs-17 text-(--pf-muted)">{paragraphs(v).map((p, i) => <p key={i}>{p}</p>)}</div>
            </div>
          </section>
        ))}
        {project.highlights.length > 0 && (
          <div className={cn(card, "p-6")}>
            <h2 className="pf-heading fs-18 font-medium">What was set up</h2>
            <ul className="mt-3 grid gap-2 @2xl:grid-cols-2">{project.highlights.map((x) => <li key={x} className="flex gap-2 fs-15"><Check className="mt-1 size-4 shrink-0 text-(--pf-accent)" aria-hidden />{x}</li>)}</ul>
          </div>
        )}
        {project.gallery.length > 0 && <div className="grid gap-4 @2xl:grid-cols-2">{project.gallery.map((m, i) => <MediaView key={i} media={m} ratio={m.kind === "image" ? "4/3" : undefined} className="rounded-(--pf-radius)" />)}</div>}
        {project.links.length > 0 && <div className="flex flex-wrap gap-3">{project.links.map((l) => <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className={soft}>{l.label} <ArrowUpRight className="size-4" aria-hidden /></a>)}</div>}
      </div>
      <div className={cn(card, "mx-auto mt-16 flex max-w-3xl flex-col items-center gap-4 p-8 text-center")}>
        <p className="pf-heading fs-22 font-medium">Need something similar?</p>
        <CtaButton />
      </div>
      {next && next.id !== project.id && (
        <SiteLink to={{ page: "project", slug: next.slug }} className="group mx-auto mt-10 flex max-w-3xl items-center justify-between gap-4 border-t border-(--pf-border) pt-6">
          <span><span className="fs-13 text-(--pf-muted)">Next story</span><span className="block pf-heading fs-20 font-medium group-hover:text-(--pf-accent)">{next.title}</span></span>
          <ArrowRight className="size-5 shrink-0" aria-hidden />
        </SiteLink>
      )}
    </article>
  )
}

export const proassist: TemplateDefinition = {
  kit: { Section, Head: (p) => <Head {...p} />, primary: primary, secondary: soft, card: card },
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
