"use client"

import { slugify } from "@/lib/portfolio/schema"
import type { Experience, Faq, LinkItem, PortfolioContent, Profile, Project, Service, SkillGroup, Stat, Step, Testimonial } from "@/lib/portfolio/types"
import { Area, Check, Lines, ListEditor, MediaField, MediaList, SampleCheck, Select, Tags, Text } from "./fields"

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** "value | label" lines ⇄ Stat[] (used for project results). */
function statsToLines(stats: Stat[]) {
  return stats.map((s) => `${s.value} | ${s.label}`)
}
function linesToStats(lines: string[], prev: Stat[]): Stat[] {
  return lines.map((l, i) => {
    const [value, ...rest] = l.split("|")
    return { id: prev[i]?.id ?? uid("st"), value: value.trim().slice(0, 24), label: rest.join("|").trim().slice(0, 80), sample: prev[i]?.sample }
  })
}
function linksToLines(links: LinkItem[]) {
  return links.map((l) => `${l.label} | ${l.url}`)
}
function linesToLinks(lines: string[], prev: LinkItem[]): LinkItem[] {
  return lines.map((l, i) => {
    const [label, ...rest] = l.split("|")
    return { id: prev[i]?.id ?? uid("ln"), label: label.trim().slice(0, 60), url: rest.join("|").trim() }
  })
}

function uniqueSlug(title: string, projects: Project[], self: string) {
  const base = slugify(title, "project")
  let slug = base
  for (let n = 2; projects.some((p) => p.id !== self && p.slug === slug); n++) slug = `${base}-${n}`
  return slug
}

export type EditorProps = { content: PortfolioContent; setContent: (patch: Partial<PortfolioContent>, key?: string) => void; openId?: string }

function useProfile({ content, setContent }: EditorProps) {
  const p = content.profile
  const setProfile = (patch: Partial<Profile>) => setContent({ profile: { ...p, ...patch } }, `profile:${Object.keys(patch).join(",")}`)
  return { p, setProfile }
}

export function ProfileEditor(props: EditorProps) {
  const { p, setProfile } = useProfile(props)
  return (
    <div className="space-y-4">
      <Text label="Your name" value={p.name} max={90} onChange={(name) => setProfile({ name })} />
      <Text label="Professional headline" value={p.headline} max={120} placeholder="e.g. Brand designer for food & drink startups" onChange={(headline) => setProfile({ headline })} />
      <Area label="Short introduction" value={p.intro} max={400} hint="Shown in the hero." onChange={(intro) => setProfile({ intro })} />
      <Area label="About you" value={p.bio} max={4000} rows={6} hint="Leave a blank line between paragraphs." onChange={(bio) => setProfile({ bio })} />
      <MediaField label="Profile photo" value={p.photo} kinds={["image"]} onChange={(photo) => setProfile({ photo })} />
      <MediaField label="Hero visual (optional)" value={p.heroMedia} kinds={["image", "video", "embed"]} onChange={(heroMedia) => setProfile({ heroMedia })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Text label="Main button" value={p.primaryCta} max={40} onChange={(primaryCta) => setProfile({ primaryCta })} />
        <Text label="Second button" value={p.secondaryCta} max={40} onChange={(secondaryCta) => setProfile({ secondaryCta })} />
      </div>
      <Lines label="Credibility lines" value={p.trust} hint="Short, true facts. One per line, up to 6." onChange={(trust) => setProfile({ trust: trust.slice(0, 6) })} />
    </div>
  )
}

export function ContactEditor(props: EditorProps) {
  const { p, setProfile } = useProfile(props)
  return (
    <div className="space-y-4">
      <Text label="Email" type="email" value={p.email} onChange={(email) => setProfile({ email })} hint="Your contact form opens a message to this address." />
      <Text label="Location" value={p.location} max={80} onChange={(location) => setProfile({ location })} />
      <Text label="Phone (optional)" value={p.phone} max={40} onChange={(phone) => setProfile({ phone })} />
      <Text label="Booking link (optional)" value={p.bookingUrl} placeholder="https://cal.com/you" onChange={(bookingUrl) => setProfile({ bookingUrl })} />
      <Select label="Availability" value={p.availability} onChange={(availability) => setProfile({ availability })} options={[["available", "Available for work"], ["limited", "Limited availability"], ["booked", "Fully booked"]]} />
      <Text label="Availability note" value={p.availabilityNote} max={120} placeholder="e.g. Booking projects from March" onChange={(availabilityNote) => setProfile({ availabilityNote })} />
      <span className="block text-xs font-semibold text-ink-700">Social & profile links</span>
      <ListEditor<LinkItem>
        items={p.socials}
        max={8}
        onChange={(socials) => setProfile({ socials })}
        create={() => ({ id: uid("ln"), label: "", url: "" })}
        summary={(l) => l.label || l.url}
        addLabel="Add link"
        fields={(l, u) => (
          <>
            <Text label="Label" value={l.label} max={60} placeholder="e.g. LinkedIn, Fiverr profile" onChange={(label) => u({ label })} />
            <Text label="URL" value={l.url} placeholder="https://" onChange={(url) => u({ url })} />
          </>
        )}
      />
    </div>
  )
}

export function ProjectsEditor(props: EditorProps) {
  const c = props.content
  const setContent = props.setContent
  return (
    <div className="space-y-4">
      <ListEditor<Project>
        key={props.openId}
        initialOpen={props.openId}
        items={c.projects}
        onChange={(projects) => setContent({ projects })}
        create={() => ({
          id: uid("pr"), slug: uniqueSlug("New project", c.projects, ""), title: "New project", category: "", summary: "", year: "", client: "", role: "",
          cover: null, gallery: [], tags: [], results: [], challenge: "", approach: "", outcome: "", highlights: [], links: [], featured: true,
        })}
        summary={(x) => x.title}
        addLabel="Add project"
        fields={(x, u) => (
          <>
            <Text label="Title" value={x.title} max={120} onChange={(title) => u({ title, slug: uniqueSlug(title, c.projects, x.id) })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Category" value={x.category} max={60} placeholder="e.g. Website, Branding" onChange={(category) => u({ category })} />
              <Text label="Year" value={x.year} max={12} onChange={(year) => u({ year })} />
              <Text label="Client" value={x.client} max={80} onChange={(client) => u({ client })} />
              <Text label="Your role" value={x.role} max={80} onChange={(role) => u({ role })} />
            </div>
            <Area label="Summary" value={x.summary} max={400} onChange={(summary) => u({ summary })} />
            <MediaField label="Cover" value={x.cover} onChange={(cover) => u({ cover })} />
            <Tags label="Tags" value={x.tags} onChange={(tags) => u({ tags })} />
            <Lines label="Results" value={statsToLines(x.results)} hint="One per line as “value | what it measured”, e.g. “38% | faster checkout”. Only real, checkable numbers." onChange={(lines) => u({ results: linesToStats(lines, x.results).slice(0, 6) })} />
            <Area label="Challenge" value={x.challenge} max={3000} rows={3} onChange={(challenge) => u({ challenge })} />
            <Area label="Approach" value={x.approach} max={3000} rows={3} onChange={(approach) => u({ approach })} />
            <Area label="Outcome" value={x.outcome} max={3000} rows={3} onChange={(outcome) => u({ outcome })} />
            <Lines label="Key steps or deliverables" value={x.highlights} hint="One per line. Some templates draw these as a workflow." onChange={(highlights) => u({ highlights: highlights.slice(0, 10) })} />
            <MediaList label="Gallery" value={x.gallery} onChange={(gallery) => u({ gallery })} />
            <Lines label="Links" value={linksToLines(x.links)} hint="One per line as “label | https://…”." onChange={(lines) => u({ links: linesToLinks(lines, x.links).slice(0, 6) })} />
            <Check label="Show on the homepage" checked={x.featured} onChange={(featured) => u({ featured })} />
            <SampleCheck checked={!!x.sample} onChange={(sample) => u({ sample })} />
          </>
        )}
      />
    </div>
  )
}

export function ServicesEditor(props: EditorProps) {
  const c = props.content
  const setContent = props.setContent
  return (
    <div className="space-y-4">
      <ListEditor<Service>
        items={c.services}
        max={12}
        onChange={(services) => setContent({ services })}
        create={() => ({ id: uid("sv"), title: "New service", summary: "", deliverables: [], price: "", turnaround: "" })}
        summary={(x) => x.title}
        addLabel="Add service"
        fields={(x, u) => (
          <>
            <Text label="Service name" value={x.title} max={90} onChange={(title) => u({ title })} />
            <Area label="Description" value={x.summary} max={500} onChange={(summary) => u({ summary })} />
            <Lines label="What's included" value={x.deliverables} onChange={(deliverables) => u({ deliverables: deliverables.slice(0, 12) })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Price (optional)" value={x.price} max={40} placeholder="e.g. From $900" onChange={(price) => u({ price })} />
              <Text label="Timeline (optional)" value={x.turnaround} max={40} placeholder="e.g. 2–3 weeks" onChange={(turnaround) => u({ turnaround })} />
            </div>
            <SampleCheck checked={!!x.sample} onChange={(sample) => u({ sample })} />
          </>
        )}
      />
    </div>
  )
}

export function SkillsEditor(props: EditorProps) {
  const c = props.content
  const setContent = props.setContent
  return (
    <div className="space-y-4">
      <ListEditor<SkillGroup & { sample?: boolean }>
        items={c.skills}
        max={8}
        onChange={(skills) => setContent({ skills })}
        create={() => ({ id: uid("sk"), name: "Skills", items: [] })}
        summary={(x) => `${x.name} (${x.items.length})`}
        addLabel="Add group"
        fields={(x, u) => (
          <>
            <Text label="Group name" value={x.name} max={60} placeholder="e.g. Tools, Languages, Specialties" onChange={(name) => u({ name })} />
            <Tags label="Items" value={x.items} onChange={(items) => u({ items: items.slice(0, 30) })} />
          </>
        )}
      />
    </div>
  )
}

export function StatsEditor(props: EditorProps) {
  const c = props.content
  const setContent = props.setContent
  return (
    <div className="space-y-4">
      <p className="text-[11px] leading-relaxed text-ink-soft">Use figures you can back up. Any metric works: years of experience, projects delivered, revenue, leads, response time.</p>
      <ListEditor<Stat>
        items={c.stats}
        max={8}
        onChange={(stats) => setContent({ stats })}
        create={() => ({ id: uid("st"), value: "", label: "" })}
        summary={(x) => [x.value, x.label].filter(Boolean).join(" ")}
        addLabel="Add highlight"
        fields={(x, u) => (
          <>
            <div className="grid gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
              <Text label="Value" value={x.value} max={24} placeholder="e.g. 40+" onChange={(value) => u({ value })} />
              <Text label="Label" value={x.label} max={80} placeholder="e.g. projects delivered" onChange={(label) => u({ label })} />
            </div>
            <SampleCheck checked={!!x.sample} onChange={(sample) => u({ sample })} />
          </>
        )}
      />
    </div>
  )
}

export function TestimonialsEditor(props: EditorProps) {
  const c = props.content
  const setContent = props.setContent
  return (
    <div className="space-y-4">
      <p className="text-[11px] leading-relaxed text-ink-soft">Only add real feedback you have permission to share. Never invent reviews.</p>
      <ListEditor<Testimonial>
        items={c.testimonials}
        max={12}
        onChange={(testimonials) => setContent({ testimonials })}
        create={() => ({ id: uid("tm"), quote: "", author: "", role: "" })}
        summary={(x) => x.author || x.quote.slice(0, 40)}
        addLabel="Add testimonial"
        fields={(x, u) => (
          <>
            <Area label="Quote" value={x.quote} max={600} onChange={(quote) => u({ quote })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Name" value={x.author} max={80} onChange={(author) => u({ author })} />
              <Text label="Role / company" value={x.role} max={100} onChange={(role) => u({ role })} />
            </div>
            <SampleCheck checked={!!x.sample} onChange={(sample) => u({ sample })} />
          </>
        )}
      />
    </div>
  )
}

export function ExperienceEditor(props: EditorProps) {
  const c = props.content
  const setContent = props.setContent
  return (
    <div className="space-y-4">
      <ListEditor<Experience>
        items={c.experience}
        max={20}
        onChange={(experience) => setContent({ experience })}
        create={() => ({ id: uid("ex"), kind: "work", title: "", org: "", period: "", summary: "" })}
        summary={(x) => [x.title, x.org].filter(Boolean).join(" · ")}
        addLabel="Add entry"
        fields={(x, u) => (
          <>
            <Select label="Type" value={x.kind} onChange={(kind) => u({ kind })} options={[["work", "Work"], ["education", "Education"], ["certification", "Certification"]]} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Title" value={x.title} max={100} onChange={(title) => u({ title })} />
              <Text label="Organisation" value={x.org} max={100} onChange={(org) => u({ org })} />
            </div>
            <Text label="Period" value={x.period} max={40} placeholder="e.g. 2021 – now" onChange={(period) => u({ period })} />
            <Area label="Summary" value={x.summary} max={600} onChange={(summary) => u({ summary })} />
            <SampleCheck checked={!!x.sample} onChange={(sample) => u({ sample })} />
          </>
        )}
      />
    </div>
  )
}

export function ProcessEditor(props: EditorProps) {
  const c = props.content
  const setContent = props.setContent
  return (
    <div className="space-y-4">
      <ListEditor<Step & { sample?: boolean }>
        items={c.process}
        max={8}
        onChange={(process) => setContent({ process })}
        create={() => ({ id: uid("ps"), title: "", description: "" })}
        summary={(x) => x.title}
        addLabel="Add step"
        fields={(x, u) => (
          <>
            <Text label="Step" value={x.title} max={80} onChange={(title) => u({ title })} />
            <Area label="Description" value={x.description} max={400} onChange={(description) => u({ description })} />
          </>
        )}
      />
    </div>
  )
}

export function FaqEditor(props: EditorProps) {
  const c = props.content
  const setContent = props.setContent
  return (
    <div className="space-y-4">
      <ListEditor<Faq & { sample?: boolean }>
        items={c.faqs}
        max={16}
        onChange={(faqs) => setContent({ faqs })}
        create={() => ({ id: uid("fq"), question: "", answer: "" })}
        summary={(x) => x.question}
        addLabel="Add question"
        fields={(x, u) => (
          <>
            <Text label="Question" value={x.question} max={200} onChange={(question) => u({ question })} />
            <Area label="Answer" value={x.answer} max={1200} onChange={(answer) => u({ answer })} />
          </>
        )}
      />
    </div>
  )
}

