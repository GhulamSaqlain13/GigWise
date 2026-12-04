"use client"

import { useState, type ReactNode } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { CurrentYear } from "@/components/marketing/current-year"
import type { Media, PageId, Project } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { AvailabilityDot, ContactForm, FaqList, Lightbox, Reveal, SampleNote, SampleTag, SocialLinks, useScrollLock } from "../site/bits"
import { SiteLink, useSite } from "../site/context"
import { Editable, headingPath } from "../site/editable"
import { MediaView, ProjectCover, coverImage } from "../site/media"
import { categories, neighbours, paragraphs, useContent, useFeatured, useHeading, useNav } from "../site/use-content"
import type { SectionProps, TemplateDefinition } from "./types"

// Lensfolio: quiet and image-first. A side rail instead of a header, galleries
// that keep every photo's own aspect ratio, and a lightbox for close looking.

const pad = "px-5 @2xl:px-10 @6xl:px-14"
const serif = "pf-heading font-light"
const tiny = "fs-11 tracking-[0.2em] uppercase text-(--pf-muted)"
const link = "underline decoration-(--pf-border) underline-offset-[5px] transition-colors hover:decoration-(--pf-text)"
const btn = "inline-flex h-11 items-center gap-2 rounded-(--pf-radius-btn) border border-(--pf-text) px-6 fs-13 tracking-[0.12em] uppercase transition-colors hover:bg-(--pf-text) hover:text-(--pf-bg)"

function Shell({ children }: { children: ReactNode }) {
  const { portfolio, route } = useSite()
  const { profile } = portfolio.content
  const nav = useNav()
  const [open, setOpen] = useState(false)
  useScrollLock(open)
  const items = [{ page: "home" as const, label: "Index" }, ...nav]
  return (
    <div className="@5xl:grid @5xl:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-(--pf-vh) flex-col justify-between border-r border-(--pf-border) p-8 @5xl:flex">
        <div>
          <SiteLink to={{ page: "home" }} className={cn(serif, "block fs-32 leading-[1.05] italic")}>{profile.name || "Your name"}</SiteLink>
          <p className="mt-3 fs-13 leading-snug text-(--pf-muted)">{profile.headline}</p>
          <nav aria-label="Main" className="mt-12">
            <ul className="space-y-2.5">
              {items.map((item) => (
                <li key={item.page}>
                  <SiteLink to={{ page: item.page }} aria-current={route.page === item.page ? "page" : undefined} className="group flex items-center gap-3 fs-14 text-(--pf-muted) transition-colors hover:text-(--pf-text) aria-[current=page]:text-(--pf-text)">
                    <span className="h-px w-3 bg-current transition-[width] group-hover:w-6 group-aria-[current=page]:w-6" aria-hidden />{item.label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="space-y-4 fs-13">
          <AvailabilityDot className="text-(--pf-muted)" />
          {profile.email && <a href={`mailto:${profile.email}`} className={cn(link, "block break-all")}>{profile.email}</a>}
          <SocialLinks className="flex-col gap-1.5 text-(--pf-muted)" arrow={false} />
          <p className="pt-2 fs-11 text-(--pf-muted)">© <CurrentYear /> {profile.name}</p>
        </div>
      </aside>
      <header className={cn(pad, "sticky top-0 z-30 flex h-16 items-center justify-between border-b border-(--pf-border) bg-(--pf-bg) @5xl:hidden")}>
        <SiteLink to={{ page: "home" }} className={cn(serif, "truncate fs-24 italic")}>{profile.name || "Your name"}</SiteLink>
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} className="fs-12 tracking-[0.2em] uppercase">Menu</button>
      </header>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-(--pf-bg) p-6">
          <button type="button" autoFocus onClick={() => setOpen(false)} className="self-end fs-12 tracking-[0.2em] uppercase">Close</button>
          <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center gap-3">
            {items.map((item) => (
              <SiteLink key={item.page} to={{ page: item.page }} onClick={() => setOpen(false)} className={cn(serif, "fs-48 italic")}>{item.label}</SiteLink>
            ))}
          </nav>
          <SocialLinks className="fs-14 text-(--pf-muted)" arrow={false} />
        </div>
      )}
      <main className="min-w-0">
        {children}
        <footer className={cn(pad, "flex flex-wrap items-center justify-between gap-4 border-t border-(--pf-border) py-8 fs-12 text-(--pf-muted) @5xl:hidden")}>
          <span>© <CurrentYear /> {profile.name}</span>
          <SocialLinks arrow={false} />
        </footer>
      </main>
    </div>
  )
}

function Head({ id, eyebrow, title, intro }: { id: string; eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className={tiny}><Editable path={headingPath(id, "eyebrow")} value={eyebrow} /></p>}
      <h2 id={`h-${id}`} className={cn(serif, "mt-3 fs-[clamp(2rem,4.4cqi,3.5rem)] leading-[1.05]")}><Editable path={headingPath(id, "title")} value={title} /></h2>
      {intro && <p className="mt-3 text-(--pf-muted)"><Editable path={headingPath(id, "intro")} value={intro} multiline /></p>}
    </div>
  )
}

function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className={cn(pad, "scroll-mt-16 py-20 @4xl:py-28", className)}>{children}</section>
  )
}

function Hero() {
  const { portfolio } = useSite()
  const { profile, projects } = portfolio.content
  const media = profile.heroMedia ?? projects.map(coverImage).find(Boolean) ?? null
  const framed = portfolio.design.backgroundDetail
  return (
    <section>
      <div className={cn("relative h-[calc(var(--pf-vh)-4rem)] min-h-[480px] @5xl:h-(--pf-vh)", framed && "p-3 @2xl:p-6")}>
        {media ? (
          <MediaView media={media} ratio="none" ambient={media.kind === "video"} className="size-full rounded-(--pf-radius)" eager />
        ) : (
          <div className="size-full rounded-(--pf-radius) bg-(--pf-surface)" />
        )}
        <div className={cn("pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between rounded-b-(--pf-radius) bg-gradient-to-t from-black/50 to-transparent p-6 pt-20 text-white @2xl:p-10 @2xl:pt-24", framed && "mx-3 mb-3 @2xl:mx-6 @2xl:mb-6")}>
          <p className="fs-12 tracking-[0.2em] uppercase opacity-80 drop-shadow">{media?.caption || media?.alt}</p>
        </div>
      </div>
      <Reveal className={cn(pad, "py-16 @4xl:py-24")}>
        <p className={cn(serif, "max-w-4xl fs-[clamp(1.6rem,3.6cqi,2.9rem)] leading-[1.2]")}>
          {profile.intro || profile.headline || "Your introduction"}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <SiteLink to={{ page: "work" }} className={btn}><Editable path="profile.secondaryCta" value={profile.secondaryCta} placeholder="View galleries" /></SiteLink>
          <SiteLink to={{ page: "contact" }} className={cn(link, "fs-14")}><Editable path="profile.primaryCta" value={profile.primaryCta} placeholder="Get in touch" /></SiteLink>
        </div>
      </Reveal>
    </section>
  )
}

function Tile({ project, ratio, caption = "below" }: { project: Project; ratio?: "1/1" | "none"; caption?: "below" | "hover" }) {
  const media = coverImage(project)
  return (
    <Reveal as="article" className="group break-inside-avoid">
      <SiteLink to={{ page: "project", slug: project.slug }} className="relative block">
        <ProjectCover project={project} ratio={ratio ?? media?.ratio ?? "3/2"} className="rounded-(--pf-radius)" imgClassName="transition-[transform,filter] duration-700 group-hover:scale-[1.02] group-hover:brightness-95" />
        {caption === "hover" ? (
          <span className="absolute inset-0 flex items-end rounded-(--pf-radius) bg-gradient-to-t from-black/55 to-transparent p-5 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            <span><span className={cn(serif, "block fs-24 italic")}>{project.title}</span><span className="fs-12 tracking-[0.15em] uppercase opacity-80">{project.category}</span></span>
          </span>
        ) : null}
        <span className={cn("mt-3 flex items-baseline justify-between gap-3", caption === "hover" && "@3xl:hidden")}>
          <span className={cn(serif, "fs-21 italic")}>{project.title}</span>
          <span className="flex shrink-0 items-center gap-2 fs-12 text-(--pf-muted)">{project.sample && <SampleTag />}{project.year}</span>
        </span>
      </SiteLink>
    </Reveal>
  )
}

function Galleries({ projects }: { projects: Project[] }) {
  const { portfolio } = useSite()
  const layout = portfolio.design.projectLayout
  if (layout === "showcase") return <div className="space-y-16">{projects.map((p) => <Tile key={p.id} project={p} />)}</div>
  if (layout === "grid") return <div className="grid gap-6 @2xl:grid-cols-2 @6xl:grid-cols-3">{projects.map((p) => <Tile key={p.id} project={p} ratio="1/1" caption="hover" />)}</div>
  return <div className="columns-1 gap-6 @2xl:columns-2 @6xl:columns-3 [&>*]:mb-10">{projects.map((p) => <Tile key={p.id} project={p} caption="hover" />)}</div>
}

function Projects({ variant }: SectionProps) {
  const h = useHeading("projects", { eyebrow: "Galleries", title: "Selected series" })
  const featured = useFeatured(variant === "home" ? 6 : undefined)
  return (
    <Section id="projects" className="pt-4 @4xl:pt-6">
      <div className="mb-10 flex items-end justify-between gap-6">
        <Head id="projects" {...h} />
        <SiteLink to={{ page: "work" }} className={cn(link, "shrink-0 fs-13")}>All galleries</SiteLink>
      </div>
      <Galleries projects={featured} />
    </Section>
  )
}

function About({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("about", { eyebrow: "About", title: "Behind the camera" })
  const paras = paragraphs(profile.bio || profile.intro)
  return (
    <Section id="about">
      <div className="grid items-center gap-12 @4xl:grid-cols-2 @4xl:gap-20">
        {profile.photo && <MediaView media={profile.photo} ratio="4/5" className="rounded-(--pf-radius)" />}
        <div>
          <Head id="about" {...h} />
          <div className="mt-6 space-y-5 fs-17 leading-relaxed text-(--pf-muted)">{(variant === "home" ? paras.slice(0, 2) : paras).map((p, i) => <p key={i}>{p}</p>)}</div>
          {variant === "home" && <SiteLink to={{ page: "about" }} className={cn(link, "mt-6 inline-block fs-14")}>More about me</SiteLink>}
        </div>
      </div>
    </Section>
  )
}

function Services({ variant }: SectionProps) {
  const { services } = useContent()
  const h = useHeading("services", { eyebrow: "Commissions", title: "Ways to work together" })
  return (
    <Section id="services">
      <Head id="services" {...h} />
      <ul className="mt-12 grid gap-12 @3xl:grid-cols-3">
        {services.map((s) => (
          <li key={s.id} className="border-t border-(--pf-text) pt-5">
            <h3 className={cn(serif, "flex flex-wrap items-center gap-3 fs-28 italic")}>{s.title}{s.sample && <SampleTag />}</h3>
            {s.price && <p className="mt-1 fs-14">{s.price}</p>}
            <p className="mt-3 fs-15 text-(--pf-muted)">{s.summary}</p>
            {(variant === "page" ? s.deliverables : s.deliverables.slice(0, 3)).length > 0 && (
              <ul className="mt-4 space-y-1 fs-14 text-(--pf-muted)">{(variant === "page" ? s.deliverables : s.deliverables.slice(0, 3)).map((d) => <li key={d}>— {d}</li>)}</ul>
            )}
            {s.turnaround && <p className={cn(tiny, "mt-4")}>{s.turnaround}</p>}
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Testimonials() {
  const { testimonials } = useContent()
  const h = useHeading("testimonials", { eyebrow: "Kind words", title: "From clients" })
  return (
    <Section id="testimonials">
      <Head id="testimonials" {...h} />
      <div className="mt-12 grid gap-12 @3xl:grid-cols-2">
        {testimonials.map((t) => (
          <figure key={t.id}>
            <blockquote className={cn(serif, "fs-[clamp(1.4rem,2.4cqi,1.85rem)] leading-snug italic")}>“{t.quote}”</blockquote>
            <figcaption className={cn(tiny, "mt-4 flex flex-wrap items-center gap-2")}>{t.author} — {t.role}{t.sample && <SampleTag />}</figcaption>
          </figure>
        ))}
      </div>
      <SampleNote show={testimonials.some((t) => t.sample)} className="mt-10" />
    </Section>
  )
}

function Skills() {
  const { skills } = useContent()
  const h = useHeading("skills", { eyebrow: "Practice", title: "Specialities" })
  return (
    <Section id="skills">
      <Head id="skills" {...h} />
      <dl className="mt-10 space-y-6">
        {skills.filter((g) => g.items.length).map((g) => (
          <div key={g.id} className="grid gap-2 border-t border-(--pf-border) pt-4 @3xl:grid-cols-[200px_minmax(0,1fr)]">
            <dt className={tiny}>{g.name}</dt>
            <dd className={cn(serif, "fs-22 italic")}>{g.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

function Stats() {
  const { stats } = useContent()
  return (
    <Section id="stats" className="py-12">
      <h2 id="h-stats" className="sr-only">In numbers</h2>
      <dl className="flex flex-wrap gap-x-16 gap-y-8">
        {stats.map((s) => (
          <div key={s.id}><dd className={cn(serif, "fs-48 leading-none")}>{s.value}</dd><dt className={cn(tiny, "mt-2 flex items-center gap-2")}>{s.label}{s.sample && <SampleTag />}</dt></div>
        ))}
      </dl>
    </Section>
  )
}

function ExperienceSection() {
  const { experience } = useContent()
  const h = useHeading("experience", { eyebrow: "Background", title: "Experience" })
  return (
    <Section id="experience">
      <Head id="experience" {...h} />
      <ul className="mt-10">
        {experience.map((e) => (
          <li key={e.id} className="grid gap-1 border-t border-(--pf-border) py-4 @3xl:grid-cols-[160px_minmax(0,1fr)]">
            <span className="fs-13 text-(--pf-muted)">{e.period}</span>
            <span><span className={cn(serif, "fs-20 italic")}>{e.title}</span> <span className="text-(--pf-muted)">— {e.org}</span>{e.sample && <SampleTag className="ml-2" />}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Process() {
  const { process } = useContent()
  const h = useHeading("process", { eyebrow: "Process", title: "How a shoot comes together" })
  return (
    <Section id="process">
      <Head id="process" {...h} />
      <ol className="mt-12 grid gap-10 @3xl:grid-cols-2 @6xl:grid-cols-4">
        {process.map((s, i) => (
          <li key={s.id}>
            <span className={tiny}>0{i + 1}</span>
            <h3 className={cn(serif, "mt-3 fs-24 italic")}>{s.title}</h3>
            <p className="mt-2 fs-15 text-(--pf-muted)">{s.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function FaqSection() {
  const h = useHeading("faq", { eyebrow: "Questions", title: "Good to know" })
  return (
    <Section id="faq">
      <Head id="faq" {...h} />
      <FaqList className="mt-10 max-w-3xl" itemClassName="border-t border-(--pf-border) py-5" questionClassName={cn(serif, "fs-22 italic")} />
    </Section>
  )
}

function Contact({ variant }: SectionProps) {
  const { profile } = useContent()
  const h = useHeading("contact", { eyebrow: "Enquiries", title: "Let's make photographs together.", intro: "Share the date, the place and a little about what you have in mind." })
  const input = "w-full border-0 border-b border-(--pf-border) bg-transparent px-0 py-2.5 fs-16 outline-none focus:border-(--pf-text)"
  return (
    <Section id="contact" className={variant === "home" ? "border-t border-(--pf-border)" : ""}>
      <div className="grid gap-14 @5xl:grid-cols-2">
        <div>
          <Head id="contact" {...h} />
          {profile.email && <a href={`mailto:${profile.email}`} className={cn(serif, link, "mt-8 inline-block fs-28 italic")}>{profile.email}</a>}
          <AvailabilityDot className="mt-6 flex fs-14 text-(--pf-muted)" />
        </div>
        <ContactForm classes={{ label: tiny, input, button: btn }} buttonLabel="Send enquiry" />
      </div>
    </Section>
  )
}

function PageHeader({ page }: { page: Exclude<PageId, "home"> }) {
  if (page === "contact") return null
  const title = { work: "Galleries", about: "About", services: "Commissions" }[page]
  return (
    <header className={cn(pad, "pt-16 pb-4 @4xl:pt-24")}>
      <h1 className={cn(serif, "fs-[clamp(3rem,8cqi,6.5rem)] leading-none italic")}>{title}</h1>
    </header>
  )
}

function WorkIndex() {
  const { projects } = useContent()
  const cats = categories(projects)
  const [filter, setFilter] = useState<string | null>(null)
  const list = filter ? projects.filter((p) => p.category === filter) : projects
  return (
    <section className={cn(pad, "py-10")}>
      {cats.length > 1 && (
        <div role="group" aria-label="Filter galleries" className="mb-10 flex flex-wrap gap-x-6 gap-y-2">
          {[null, ...cats].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className="fs-14 text-(--pf-muted) transition-colors hover:text-(--pf-text) aria-pressed:text-(--pf-text) aria-pressed:underline aria-pressed:underline-offset-[5px]">{c ?? "All"}</button>
          ))}
        </div>
      )}
      <Galleries projects={list} />
    </section>
  )
}

function ProjectDetail({ project }: { project: Project }) {
  const { projects } = useContent()
  const { prev, next } = neighbours(projects, project.slug)
  const [open, setOpen] = useState<number | null>(null)
  const media: Media[] = [...(project.cover ? [project.cover] : []), ...project.gallery]
  const images = media.filter((m) => m.kind === "image")
  const text = [project.challenge, project.approach, project.outcome].filter(Boolean)
  return (
    <article className={cn(pad, "py-12")}>
      <SiteLink to={{ page: "work" }} className={cn(tiny, "inline-flex items-center gap-2 hover:text-(--pf-text)")}><ArrowLeft className="size-3.5" aria-hidden /> Galleries</SiteLink>
      <header className="mt-8 grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @4xl:items-end">
        <div>
          <p className={tiny}>{[project.category, project.year].filter(Boolean).join(" · ")}</p>
          <h1 className={cn(serif, "mt-3 fs-[clamp(2.75rem,7cqi,5.5rem)] leading-none italic")}>{project.title}</h1>
          {project.sample && <p className="mt-3"><SampleTag /></p>}
        </div>
        <div className="space-y-3 fs-16 text-(--pf-muted)">
          {project.summary && <p>{project.summary}</p>}
          {text.map((t, i) => <p key={i}>{t}</p>)}
          {(project.client || project.role) && <p className={tiny}>{[project.client, project.role].filter(Boolean).join(" — ")}</p>}
        </div>
      </header>
      <div className="mt-14 columns-1 gap-6 @3xl:columns-2 [&>*]:mb-6">
        {media.map((m, i) => (
          m.kind === "image" ? (
            <button key={i} type="button" onClick={() => setOpen(images.indexOf(m))} aria-label={`Open ${m.alt || "image"}`} className="block w-full break-inside-avoid overflow-hidden rounded-(--pf-radius)">
              <MediaView media={m} imgClassName="transition-transform duration-700 hover:scale-[1.015]" eager={i < 2} />
            </button>
          ) : (
            <div key={i} className="break-inside-avoid"><MediaView media={m} className="rounded-(--pf-radius)" /></div>
          )
        ))}
      </div>
      <Lightbox items={images} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
      {project.links.length > 0 && <div className="mt-8 flex flex-wrap gap-3">{project.links.map((l) => <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className={btn}>{l.label} <ArrowUpRight className="size-4" aria-hidden /></a>)}</div>}
      {prev && next && (
        <nav aria-label="More galleries" className="mt-20 flex items-center justify-between gap-6 border-t border-(--pf-border) pt-6">
          <SiteLink to={{ page: "project", slug: prev.slug }} className={cn(serif, "flex items-center gap-2 fs-22 italic hover:opacity-70")}><ArrowLeft className="size-4" aria-hidden />{prev.title}</SiteLink>
          <SiteLink to={{ page: "project", slug: next.slug }} className={cn(serif, "flex items-center gap-2 text-right fs-22 italic hover:opacity-70")}>{next.title}<ArrowRight className="size-4" aria-hidden /></SiteLink>
        </nav>
      )}
    </article>
  )
}

export const lensfolio: TemplateDefinition = {
  kit: { Section, Head: Head, primary: btn, secondary: cn(link, "inline-flex h-11 items-center fs-13"), card: "rounded-(--pf-radius) bg-(--pf-surface)" },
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
