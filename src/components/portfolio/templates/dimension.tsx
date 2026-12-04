"use client"

import { useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Box, Menu, X } from "lucide-react"
import { CurrentYear } from "@/components/marketing/current-year"
import type { Media, PageId, Project } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { AvailabilityDot, ContactForm, FaqList, Lightbox, Reveal, SampleNote, SampleTag, SocialLinks, useScrollLock } from "../site/bits"
import { SiteLink, useSite } from "../site/context"
import { Editable, headingPath } from "../site/editable"
import { MediaView, ProjectCover } from "../site/media"
import { categories, neighbours, paragraphs, useContent, useFeatured, useHeading, useNav } from "../site/use-content"
import type { SectionProps, TemplateDefinition } from "./types"

// Dimension: spacious and architectural. Plan-style captions, crop marks,
// spec sheets and depth on hover. 3D embeds are optional extras.

const wrap = "mx-auto w-full max-w-[1440px] px-5 @2xl:px-10 @6xl:px-16"
const tag = "fs-11 font-medium tracking-[0.16em] uppercase"
const muted = "text-(--pf-muted)"
const btn = "inline-flex h-12 items-center gap-3 rounded-(--pf-radius-btn) px-6 fs-14 font-medium transition-colors"
const dark = cn(btn, "bg-(--pf-text) text-(--pf-bg) hover:bg-(--pf-accent) hover:text-(--pf-on-accent)")
const line = cn(btn, "border border-(--pf-text)/25 hover:border-(--pf-text)")
const code = (prefix: string, i: number) => `${prefix}${String(i + 1).padStart(2, "0")}`

/** Corner crop marks around a framed image (the template's background detail). */
function Marks({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  const { portfolio } = useSite()
  if (!portfolio.design.backgroundDetail) return <div className={className}>{children}</div>
  const c = "pointer-events-none absolute size-4 border-(--pf-muted)"
  return (
    <div className={cn("relative p-3 @2xl:p-4", className)}>
      <span aria-hidden className={cn(c, "top-0 left-0 border-t border-l")} />
      <span aria-hidden className={cn(c, "top-0 right-0 border-t border-r")} />
      <span aria-hidden className={cn(c, "bottom-0 left-0 border-b border-l")} />
      <span aria-hidden className={cn(c, "right-0 bottom-0 border-r border-b")} />
      {label && <span aria-hidden className={cn(tag, muted, "absolute top-1/2 -right-1 hidden origin-center translate-x-1/2 -translate-y-1/2 rotate-90 fs-10 @4xl:block")}>{label}</span>}
      {children}
    </div>
  )
}

function Shell({ children }: { children: ReactNode }) {
  const { portfolio, route } = useSite()
  const { profile } = portfolio.content
  const nav = useNav()
  const [open, setOpen] = useState(false)
  useScrollLock(open)
  return (
    <>
      <header className={cn(wrap, "flex h-20 items-center justify-between gap-6")}>
        <SiteLink to={{ page: "home" }} className="flex min-w-0 items-center gap-3">
          <span aria-hidden className="relative size-6 shrink-0 border border-(--pf-text)"><span className="absolute inset-1 border border-(--pf-accent)" /></span>
          <span className="truncate pf-heading fs-16 font-semibold tracking-tight">{profile.name || "Your name"}</span>
        </SiteLink>
        <nav aria-label="Main" className="hidden @4xl:block">
          <ul className={cn(tag, "flex items-center gap-2")}>
            {nav.map((item, i) => (
              <li key={item.page} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className={muted}>/</span>}
                <SiteLink to={{ page: item.page }} aria-current={route.page === item.page ? "page" : undefined} className="px-1 py-1 hover:text-(--pf-accent) aria-[current=page]:text-(--pf-accent)">{item.label}</SiteLink>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-label="Open menu" className="grid size-10 place-items-center @4xl:hidden"><Menu className="size-5" aria-hidden /></button>
      </header>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={() => setOpen(false)}>
          <div className="flex h-full w-[min(88%,360px)] flex-col bg-(--pf-bg) p-6" onClick={(e) => e.stopPropagation()}>
            <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-10 place-items-center self-end"><X className="size-5" aria-hidden /></button>
            <nav aria-label="Mobile" className="mt-8">
              {[{ page: "home" as const, label: "Home" }, ...nav].map((item, i) => (
                <SiteLink key={item.page} to={{ page: item.page }} onClick={() => setOpen(false)} className="flex items-baseline gap-4 border-b border-(--pf-border) py-4 pf-heading fs-28 font-light">
                  <span className={cn(tag, muted)}>{code("", i)}</span>{item.label}
                </SiteLink>
              ))}
            </nav>
          </div>
        </div>
      )}
      <main>{children}</main>
      <footer className="mt-24 border-t border-(--pf-border)">
        <div className={cn(wrap, "grid gap-8 py-12 @4xl:grid-cols-4")}>
          <p className="pf-heading fs-20 font-light @4xl:col-span-2">{profile.headline}</p>
          <div className="space-y-2 fs-14">
            {profile.email && <a href={`mailto:${profile.email}`} className="block hover:text-(--pf-accent)">{profile.email}</a>}
            <p className={muted}>{profile.location}</p>
          </div>
          <SocialLinks className="flex-col gap-2 fs-14" />
        </div>
        <p className={cn(wrap, tag, muted, "border-t border-(--pf-border) py-5")}>© <CurrentYear /> {profile.name}</p>
      </footer>
    </>
  )
}

function Head({ id, eyebrow, title, intro, index }: { id: string; eyebrow: string; title: string; intro?: string; index?: string }) {
  return (
    <div className="grid gap-6 border-t border-(--pf-text) pt-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <p className={cn(tag, "flex gap-4")}>{index && <span className="text-(--pf-accent)">{index}</span>}<span><Editable path={headingPath(id, "eyebrow")} value={eyebrow} /></span></p>
      <div>
        <h2 id={`h-${id}`} className="pf-heading fs-[clamp(2rem,4.4cqi,3.75rem)] leading-[1.04] font-light tracking-[-0.03em] text-balance"><Editable path={headingPath(id, "title")} value={title} /></h2>
        {intro && <p className={cn("mt-4 max-w-[56ch]", muted)}><Editable path={headingPath(id, "intro")} value={intro} multiline /></p>}
      </div>
    </div>
  )
}

function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className={cn("scroll-mt-6 py-20 @4xl:py-32", className)}>
      <div className={wrap}>{children}</div>
    </section>
  )
}

function Hero() {
  const { profile, projects } = useContent()
  const media = profile.heroMedia ?? projects.find((p) => p.cover)?.cover ?? null
  return (
    <section className={cn(wrap, "grid items-end gap-12 pt-8 pb-16 @5xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @5xl:gap-16 @5xl:pt-16")}>
      <Reveal className="order-2 @5xl:order-1">
        <p className={cn(tag, "flex gap-4")}><span className="text-(--pf-accent)">001</span><span><Editable path="profile.name" value={profile.name} placeholder="Your name" /></span></p>
        <h1 className="mt-6 pf-heading fs-[clamp(2.6rem,5.6cqi,5rem)] leading-[1] font-light tracking-[-0.04em] text-balance"><Editable path="profile.headline" value={profile.headline} placeholder="Your professional headline" /></h1>
        {profile.intro && <p className={cn("mt-6 max-w-[48ch] fs-17", muted)}><Editable path="profile.intro" value={profile.intro} multiline /></p>}
        <div className="mt-10 flex flex-wrap gap-3">
          <SiteLink to={{ page: "work" }} className={dark}><Editable path="profile.secondaryCta" value={profile.secondaryCta} placeholder="Explore projects" /> <ArrowRight className="size-4" aria-hidden /></SiteLink>
          <SiteLink to={{ page: "contact" }} className={line}><Editable path="profile.primaryCta" value={profile.primaryCta} placeholder="Request a quote" /></SiteLink>
        </div>
        {profile.trust.length > 0 && (
          <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-(--pf-border) pt-5">
            {profile.trust.slice(0, 3).map((t, i) => <div key={t}><dt className={cn(tag, "text-(--pf-accent)")}>{code("0", i)}</dt><dd className="mt-1.5 fs-13 leading-snug">{t}</dd></div>)}
          </dl>
        )}
      </Reveal>
      <Reveal delay={0.1} className="order-1 @5xl:order-2">
        <Marks label={media?.caption || "Fig. A"}>
          {media ? <MediaView media={media} ratio={media.kind === "image" ? "4/3" : undefined} ambient={media.kind === "video"} className="rounded-(--pf-radius)" eager /> : <div className="aspect-[4/3] rounded-(--pf-radius) bg-(--pf-surface)" />}
        </Marks>
        <p className={cn(tag, muted, "mt-3 flex justify-between gap-4")}><span>Fig. A — {media?.alt}</span><AvailabilityDot className="normal-case tracking-normal" withNote={false} /></p>
      </Reveal>
    </section>
  )
}

function Sheet({ project, index, align = "left" }: { project: Project; index: number; align?: "left" | "right" }) {
  return (
    <Reveal as="article" className="group">
      <SiteLink to={{ page: "project", slug: project.slug }} className={cn("grid items-end gap-6 @5xl:grid-cols-12 @5xl:gap-10")}>
        <div className={cn("@5xl:col-span-8", align === "right" && "@5xl:order-2 @5xl:col-start-5")}>
          <div className="overflow-hidden rounded-(--pf-radius) transition-[box-shadow,transform] duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_40px_80px_-40px_rgb(0_0_0/0.45)]">
            <ProjectCover project={project} ratio="3/2" imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]" />
          </div>
        </div>
        <div className={cn("@5xl:col-span-4", align === "right" && "@5xl:order-1")}>
          <p className={cn(tag, "text-(--pf-accent)")}>{code("P", index)}</p>
          <h3 className="mt-3 pf-heading fs-[clamp(1.6rem,2.8cqi,2.4rem)] leading-tight font-light tracking-tight group-hover:text-(--pf-accent)">{project.title}</h3>
          {project.summary && <p className={cn("mt-3 fs-15", muted)}>{project.summary}</p>}
          <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden border border-(--pf-border) bg-(--pf-border) fs-13">
            {([["Type", project.category], ["Year", project.year]] as [string, string][]).filter(([, v]) => v).map(([k, v]) => <div key={k} className="bg-(--pf-bg) px-3 py-2"><dt className={cn(tag, muted, "fs-10")}>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          {project.sample && <SampleTag className="mt-4" />}
        </div>
      </SiteLink>
    </Reveal>
  )
}

function Card({ project, index }: { project: Project; index: number }) {
  return (
    <Reveal as="article" className="group break-inside-avoid">
      <SiteLink to={{ page: "project", slug: project.slug }} className="block">
        <div className="overflow-hidden rounded-(--pf-radius) transition-[box-shadow,transform] duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)]">
          <ProjectCover project={project} imgClassName="transition-transform duration-[1200ms] group-hover:scale-[1.04]" ratio={undefined} />
        </div>
        <div className="mt-4 grid grid-cols-[48px_minmax(0,1fr)_auto] items-baseline gap-3 border-t border-(--pf-border) pt-3">
          <span className={cn(tag, "text-(--pf-accent)")}>{code("P", index)}</span>
          <span className="pf-heading fs-19 font-light group-hover:text-(--pf-accent)">{project.title}</span>
          <span className={cn(tag, muted, "fs-10")}>{project.year}</span>
        </div>
      </SiteLink>
    </Reveal>
  )
}

function Works({ projects }: { projects: Project[] }) {
  const { portfolio } = useSite()
  const layout = portfolio.design.projectLayout
  if (layout === "grid") return <div className="grid gap-x-10 gap-y-16 @3xl:grid-cols-2">{projects.map((p, i) => <Card key={p.id} project={p} index={i} />)}</div>
  if (layout === "masonry") return <div className="columns-1 gap-10 @3xl:columns-2 @6xl:columns-3 [&>*]:mb-14">{projects.map((p, i) => <Card key={p.id} project={p} index={i} />)}</div>
  return <div className="space-y-24 @4xl:space-y-32">{projects.map((p, i) => <Sheet key={p.id} project={p} index={i} align={i % 2 ? "right" : "left"} />)}</div>
}

function Projects({ variant }: SectionProps) {
  const h = useHeading("projects", { eyebrow: "Projects", title: "Spaces and objects, visualised before they exist." })
  const featured = useFeatured(variant === "home" ? 4 : undefined)
  return (
    <Section id="projects">
      <Head id="projects" index="002" {...h} />
      <div className="mt-16"><Works projects={featured} /></div>
      {variant === "home" && <div className="mt-16 flex justify-end"><SiteLink to={{ page: "work" }} className={line}>All projects <ArrowRight className="size-4" aria-hidden /></SiteLink></div>}
    </Section>
  )
}

function About({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("about", { eyebrow: "Studio", title: "Architecture first, rendering second." })
  const paras = paragraphs(profile.bio || profile.intro)
  return (
    <Section id="about" className="bg-(--pf-surface)">
      <Head id="about" index="003" {...h} />
      <div className="mt-14 grid gap-12 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>{profile.photo && <Marks><MediaView media={profile.photo} ratio="3/4" className="rounded-(--pf-radius)" /></Marks>}</div>
        <div className="max-w-2xl space-y-5 fs-18 leading-relaxed">
          {(variant === "home" ? paras.slice(0, 2) : paras).map((p, i) => <p key={i} className={i ? muted : "pf-heading fs-[clamp(1.25rem,2.2cqi,1.6rem)] leading-snug font-light"}>{p}</p>)}
          {variant === "home" && <SiteLink to={{ page: "about" }} className={cn(line, "mt-4")}>About the studio <ArrowRight className="size-4" aria-hidden /></SiteLink>}
        </div>
      </div>
    </Section>
  )
}

function Services({ variant }: SectionProps) {
  const { services } = useContent()
  const h = useHeading("services", { eyebrow: "Services", title: "Stills, motion and interactive views." })
  return (
    <Section id="services">
      <Head id="services" index="004" {...h} />
      <div className="mt-14 grid gap-px overflow-hidden border border-(--pf-border) bg-(--pf-border) @3xl:grid-cols-2 @6xl:grid-cols-3">
        {services.map((s, i) => (
          <article key={s.id} className="flex flex-col bg-(--pf-bg) p-7">
            <div className="flex items-center justify-between gap-3"><span className={cn(tag, "text-(--pf-accent)")}>{code("S", i)}</span>{s.sample && <SampleTag />}</div>
            <h3 className="mt-8 pf-heading fs-24 font-light tracking-tight">{s.title}</h3>
            <p className={cn("mt-3 fs-15", muted)}>{s.summary}</p>
            <table className="mt-6 w-full fs-13">
              <tbody className="divide-y divide-(--pf-border) border-y border-(--pf-border)">
                {s.price && <tr><th scope="row" className={cn(tag, muted, "py-2 text-left font-normal fs-10")}>Fee</th><td className="py-2 text-right">{s.price}</td></tr>}
                {s.turnaround && <tr><th scope="row" className={cn(tag, muted, "py-2 text-left font-normal fs-10")}>Time</th><td className="py-2 text-right">{s.turnaround}</td></tr>}
                {(variant === "page" ? s.deliverables : s.deliverables.slice(0, 3)).map((d, j) => <tr key={d}><th scope="row" className={cn(tag, muted, "py-2 text-left font-normal fs-10")}>{j === 0 ? "Includes" : ""}</th><td className="py-2 text-right">{d}</td></tr>)}
              </tbody>
            </table>
          </article>
        ))}
      </div>
    </Section>
  )
}

function Process() {
  const { process } = useContent()
  const h = useHeading("process", { eyebrow: "Process", title: "Drawings in, images out." })
  return (
    <Section id="process">
      <Head id="process" index="005" {...h} />
      <ol className="mt-14 grid gap-10 @3xl:grid-cols-2 @6xl:grid-cols-4">
        {process.map((s, i) => (
          <li key={s.id} className="border-t border-dashed border-(--pf-muted) pt-5">
            <span className={cn(tag, "text-(--pf-accent)")}>{code("A", i)}</span>
            <h3 className="mt-4 pf-heading fs-22 font-light">{s.title}</h3>
            <p className={cn("mt-2 fs-15", muted)}>{s.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Skills() {
  const { skills } = useContent()
  const h = useHeading("skills", { eyebrow: "Capabilities", title: "Disciplines & software" })
  return (
    <Section id="skills">
      <Head id="skills" index="006" {...h} />
      <div className="mt-12 grid gap-10 @4xl:grid-cols-2">
        {skills.filter((g) => g.items.length).map((g) => (
          <table key={g.id} className="w-full">
            <caption className={cn(tag, "pb-3 text-left text-(--pf-accent)")}>{g.name}</caption>
            <tbody className="divide-y divide-(--pf-border) border-y border-(--pf-border)">
              {g.items.map((x, i) => <tr key={x}><td className={cn(tag, muted, "w-12 py-3 fs-10")}>{String(i + 1).padStart(2, "0")}</td><td className="py-3 pf-heading fs-18 font-light">{x}</td></tr>)}
            </tbody>
          </table>
        ))}
      </div>
    </Section>
  )
}

function Stats() {
  const { stats } = useContent()
  return (
    <Section id="stats" className="py-14">
      <h2 id="h-stats" className="sr-only">Figures</h2>
      <dl className="grid gap-px overflow-hidden border border-(--pf-border) bg-(--pf-border) @3xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.id} className="bg-(--pf-bg) p-7">
            <dd className="pf-heading fs-[clamp(2.25rem,4.4cqi,3.5rem)] leading-none font-light">{s.value}</dd>
            <dt className={cn(tag, muted, "mt-3 flex items-center gap-2")}>{s.label}{s.sample && <SampleTag />}</dt>
          </div>
        ))}
      </dl>
    </Section>
  )
}

function Testimonials() {
  const { testimonials } = useContent()
  const h = useHeading("testimonials", { eyebrow: "Clients", title: "Notes from collaborators" })
  return (
    <Section id="testimonials">
      <Head id="testimonials" index="007" {...h} />
      <div className="mt-14 grid gap-10 @4xl:grid-cols-2">
        {testimonials.map((t) => (
          <figure key={t.id} className="border-l-2 border-(--pf-accent) pl-6">
            <blockquote className="pf-heading fs-[clamp(1.25rem,2.2cqi,1.6rem)] leading-snug font-light">“{t.quote}”</blockquote>
            <figcaption className={cn(tag, muted, "mt-5 flex flex-wrap items-center gap-2")}>{t.author} / {t.role}{t.sample && <SampleTag />}</figcaption>
          </figure>
        ))}
      </div>
      <SampleNote show={testimonials.some((t) => t.sample)} className="mt-10" />
    </Section>
  )
}

function ExperienceSection() {
  const { experience } = useContent()
  const h = useHeading("experience", { eyebrow: "Background", title: "Practice & education" })
  return (
    <Section id="experience">
      <Head id="experience" index="008" {...h} />
      <table className="mt-12 w-full fs-15">
        <tbody className="divide-y divide-(--pf-border) border-y border-(--pf-border)">
          {experience.map((e) => (
            <tr key={e.id} className="align-top">
              <td className={cn(tag, muted, "w-32 py-4 pr-4 fs-10 @3xl:w-48")}>{e.period}</td>
              <td className="py-4 pr-4"><span className="pf-heading fs-18 font-light">{e.title}</span><span className={cn("block", muted)}>{e.org}</span></td>
              <td className={cn("hidden py-4 @3xl:table-cell", muted)}>{e.summary}{e.sample && <SampleTag className="ml-2" />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  )
}

function FaqSection() {
  const h = useHeading("faq", { eyebrow: "FAQ", title: "Before you send drawings" })
  return (
    <Section id="faq">
      <Head id="faq" index="009" {...h} />
      <div className="mt-10 @4xl:ml-[33.33%]">
        <FaqList itemClassName="border-t border-(--pf-border) py-5 last:border-b" questionClassName="pf-heading fs-19 font-light" />
      </div>
    </Section>
  )
}

function Contact({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("contact", { eyebrow: "Contact", title: "Send the drawings. I'll send back a quote.", intro: "Include plans, a material list and your deadline, or just a sketch for early concepts." })
  const input = "w-full rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-bg) px-4 py-3 fs-15 outline-none focus:border-(--pf-text)"
  return (
    <Section id="contact" className={variant === "home" ? "bg-(--pf-surface)" : ""}>
      <Head id="contact" index="010" {...h} />
      <div className="mt-14 grid gap-12 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="space-y-4 fs-15">
          {profile.email && <a href={`mailto:${profile.email}`} className="block pf-heading fs-22 font-light break-all hover:text-(--pf-accent)">{profile.email}</a>}
          <AvailabilityDot className={muted} />
          <p className={muted}>{profile.location}</p>
          <SocialLinks className="pt-2" />
        </div>
        <Marks><ContactForm classes={{ label: cn(tag, muted, "fs-10"), input, button: dark }} buttonLabel="Send enquiry" /></Marks>
      </div>
    </Section>
  )
}

function PageHeader({ page }: { page: Exclude<PageId, "home"> }) {
  if (page === "contact") return null
  const title = { work: "Projects", about: "Studio", services: "Services" }[page]
  return (
    <header className={cn(wrap, "pt-12 pb-6 @4xl:pt-20")}>
      <p className={cn(tag, muted)}>Index / {title}</p>
      <h1 className="mt-4 pf-heading fs-[clamp(3rem,9cqi,8rem)] leading-[0.92] font-extralight tracking-[-0.05em]">{title}</h1>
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
        <div role="group" aria-label="Filter by type" className={cn(tag, "mb-16 flex flex-wrap gap-2 border-y border-(--pf-border) py-3")}>
          {[null, ...cats].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className="px-3 py-1.5 transition-colors hover:text-(--pf-accent) aria-pressed:bg-(--pf-text) aria-pressed:text-(--pf-bg)">{c ?? "All"}</button>
          ))}
        </div>
      )}
      <Works projects={list} />
    </section>
  )
}

function ProjectDetail({ project }: { project: Project }) {
  const { projects } = useContent()
  const { next } = neighbours(projects, project.slug)
  const [open, setOpen] = useState<number | null>(null)
  const media: Media[] = [...(project.cover ? [project.cover] : []), ...project.gallery]
  const images = media.filter((m) => m.kind === "image")
  const specs = ([["Client", project.client], ["Role", project.role], ["Year", project.year], ["Type", project.category]] as [string, string][]).filter(([, v]) => v)
  const story: [string, string][] = ([["Brief", project.challenge], ["Approach", project.approach], ["Outcome", project.outcome]] as [string, string][]).filter(([, v]) => v)
  return (
    <article>
      <header className={cn(wrap, "pt-10")}>
        <SiteLink to={{ page: "work" }} className={cn(tag, muted, "inline-flex items-center gap-2 hover:text-(--pf-text)")}><ArrowLeft className="size-3.5" aria-hidden /> Projects</SiteLink>
        <div className="mt-8 grid gap-10 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @4xl:items-end">
          <div>
            <h1 className="pf-heading fs-[clamp(2.75rem,7cqi,6rem)] leading-[0.95] font-extralight tracking-[-0.045em] text-balance">{project.title}</h1>
            {project.summary && <p className={cn("mt-5 max-w-[56ch] fs-18", muted)}>{project.summary}</p>}
            {project.sample && <SampleTag className="mt-4" />}
          </div>
          <table className="w-full fs-14">
            <caption className={cn(tag, "pb-2 text-left text-(--pf-accent)")}>Project sheet</caption>
            <tbody className="divide-y divide-(--pf-border) border-y border-(--pf-text)">
              {specs.map(([k, v]) => <tr key={k}><th scope="row" className={cn(tag, muted, "py-2.5 text-left font-normal fs-10")}>{k}</th><td className="py-2.5 text-right">{v}</td></tr>)}
              {project.results.map((r) => <tr key={r.id}><th scope="row" className={cn(tag, muted, "py-2.5 text-left font-normal fs-10")}>{r.label}</th><td className="py-2.5 text-right">{r.value}</td></tr>)}
            </tbody>
          </table>
        </div>
      </header>
      {media[0] && (
        <div className={cn(wrap, "mt-12")}>
          <Marks label={project.title}>
            {media[0].kind === "image" ? (
              <button type="button" onClick={() => setOpen(0)} aria-label="View image full screen" className="block w-full overflow-hidden rounded-(--pf-radius)"><MediaView media={media[0]} ratio="16/9" eager /></button>
            ) : <MediaView media={media[0]} className="rounded-(--pf-radius)" />}
          </Marks>
        </div>
      )}
      {story.length > 0 && (
        <div className={cn(wrap, "mt-16 grid gap-10 @4xl:grid-cols-3")}>
          {story.map(([k, v], i) => (
            <section key={k} className="border-t border-(--pf-text) pt-4">
              <h2 className={cn(tag, "flex gap-3")}><span className="text-(--pf-accent)">{code("0", i)}</span>{k}</h2>
              <div className={cn("mt-4 space-y-3 fs-16", muted)}>{paragraphs(v).map((p, j) => <p key={j}>{p}</p>)}</div>
            </section>
          ))}
        </div>
      )}
      {project.highlights.length > 0 && (
        <ul className={cn(wrap, tag, "mt-12 flex flex-wrap gap-2")}>{project.highlights.map((x) => <li key={x} className="border border-(--pf-border) px-3 py-2">{x}</li>)}</ul>
      )}
      {media.length > 1 && (
        <div className={cn(wrap, "mt-16 grid gap-8 @3xl:grid-cols-2")}>
          {media.slice(1).map((m, i) => (
            <figure key={i} className={cn(m.kind === "embed" && "@3xl:col-span-2")}>
              {m.kind === "image" ? (
                <button type="button" onClick={() => setOpen(images.indexOf(m))} aria-label={`View ${m.alt || "image"} full screen`} className="block w-full overflow-hidden rounded-(--pf-radius)"><MediaView media={m} ratio="4/3" imgClassName="transition-transform duration-700 hover:scale-[1.03]" /></button>
              ) : <MediaView media={m} className="rounded-(--pf-radius)" />}
              <figcaption className={cn(tag, muted, "mt-2 flex items-center gap-2 fs-10")}>{m.kind === "embed" && <Box className="size-3.5" aria-hidden />}{m.kind === "embed" ? "Interactive view" : `Fig. ${String.fromCharCode(66 + i)}`} — {m.caption || m.alt}</figcaption>
            </figure>
          ))}
        </div>
      )}
      <Lightbox items={images} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
      {project.links.length > 0 && <div className={cn(wrap, "mt-10 flex flex-wrap gap-3")}>{project.links.map((l) => <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className={line}>{l.label} <ArrowUpRight className="size-4" aria-hidden /></a>)}</div>}
      {next && next.id !== project.id && (
        <SiteLink to={{ page: "project", slug: next.slug }} className={cn(wrap, "group mt-24 flex items-end justify-between gap-6 border-t border-(--pf-text) pt-6")}>
          <span><span className={cn(tag, muted)}>Next project</span><span className="mt-2 block pf-heading fs-[clamp(1.75rem,4cqi,3.25rem)] font-extralight group-hover:text-(--pf-accent)">{next.title}</span></span>
          <ArrowRight className="mb-3 size-6 shrink-0 transition-transform group-hover:translate-x-2" aria-hidden />
        </SiteLink>
      )}
    </article>
  )
}

export const dimension: TemplateDefinition = {
  kit: { Section, Head: (p) => <Head {...p} />, primary: dark, secondary: line, card: "rounded-(--pf-radius) border border-(--pf-border) bg-(--pf-bg)" },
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
