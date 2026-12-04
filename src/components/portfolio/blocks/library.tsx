"use client"

import { useState, type FC } from "react"
import { Check, ExternalLink, FileText } from "lucide-react"
import type { Media } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { AvailabilityDot, Lightbox, Reveal, SocialLinks } from "../site/bits"
import { useSite } from "../site/context"
import { MediaView } from "../site/media"
import { paragraphs, useContent } from "../site/use-content"
import { ColumnsBlock } from "./elements"
import { Action, EmptyHint, Field, Headed, arr, str, type BlockProps } from "./shared"

type Item = Record<string, unknown> & { id: string }
const items = (props: BlockProps, key = "items") => arr<Item>(props.instance.data[key])
const media = (v: unknown) => (v && typeof v === "object" && str((v as Media).src) ? (v as Media) : null)
const v = (props: BlockProps) => props.instance.variant

function Availability(props: BlockProps) {
  const { instance, kit } = props
  const banner = v(props) === "banner"
  return (
    <kit.Section id={instance.id} className="py-10 @4xl:py-12">
      <div className={cn("flex flex-col items-start justify-between gap-5 @3xl:flex-row @3xl:items-center", banner ? "rounded-(--pf-radius) bg-(--pf-soft) px-6 py-6 @3xl:px-8" : cn(kit.card, "p-6"))}>
        <div className="space-y-2">
          <AvailabilityDot className="fs-13 text-(--pf-muted)" withNote={false} />
          <p className="pf-heading fs-[clamp(1.25rem,2.4cqi,1.75rem)] leading-snug font-semibold"><Field instance={instance} k="text" /></p>
        </div>
        {str(instance.data.buttonLabel) && <Action url="" className={kit.primary}><Field instance={instance} k="buttonLabel" /></Action>}
      </div>
    </kit.Section>
  )
}

function Summary(props: BlockProps) {
  const paras = paragraphs(str(props.instance.data.body))
  return (
    <Headed {...props}>
      {v(props) === "columns" ? (
        <div className="grid gap-6 fs-17 text-(--pf-muted) @3xl:grid-cols-2">{paras.map((p, i) => <p key={i}>{p}</p>)}</div>
      ) : (
        <p className="max-w-4xl pf-heading fs-[clamp(1.4rem,3cqi,2.4rem)] leading-[1.2]"><Field instance={props.instance} k="body" multiline /></p>
      )}
    </Headed>
  )
}

function Gallery(props: BlockProps) {
  const list = items(props).filter((i) => media(i.media))
  const [open, setOpen] = useState<number | null>(null)
  const { editor } = useSite()
  const images = list.map((i) => media(i.media)!).filter((m) => m.kind === "image")
  const cell = (i: Item, ratio?: "4/3" | "none") => {
    const m = media(i.media)!
    const body = (
      <figure className="group">
        <MediaView media={m} ratio={ratio === "none" ? undefined : ratio} className="rounded-(--pf-radius)" imgClassName="transition-transform duration-500 group-hover:scale-[1.03]" />
        {str(i.caption) && <figcaption className="mt-2 fs-13 text-(--pf-muted)">{str(i.caption)}</figcaption>}
      </figure>
    )
    return m.kind === "image" && !editor?.editing ? (
      <button key={i.id} type="button" onClick={() => setOpen(images.indexOf(m))} className="block w-full break-inside-avoid text-left" aria-label={`Open ${m.alt || "image"}`}>{body}</button>
    ) : <div key={i.id} className="break-inside-avoid">{body}</div>
  }
  return (
    <Headed {...props}>
      {list.length === 0 ? <EmptyHint>Add images in the panel on the right.</EmptyHint>
        : v(props) === "masonry" ? <div className="columns-1 gap-5 @2xl:columns-2 @5xl:columns-3 [&>*]:mb-5">{list.map((i) => cell(i, "none"))}</div>
        : v(props) === "strip" ? <div className="-mx-5 flex snap-x gap-5 overflow-x-auto px-5 pb-3 [&>*]:w-[min(80%,420px)] [&>*]:shrink-0 [&>*]:snap-start">{list.map((i) => cell(i, "4/3"))}</div>
        : <div className="grid gap-5 @2xl:grid-cols-2 @5xl:grid-cols-3">{list.map((i) => cell(i, "4/3"))}</div>}
      <Lightbox items={images} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </Headed>
  )
}

function Video(props: BlockProps) {
  const m = media(props.instance.data.media)
  const player = m ? <MediaView media={m} className="rounded-(--pf-radius)" /> : <EmptyHint>Add a video file or a YouTube / Vimeo link.</EmptyHint>
  if (v(props) === "split") {
    return (
      <Headed {...props}>
        <div className="grid items-center gap-10 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {player}
          <p className="fs-17 text-(--pf-muted)"><Field instance={props.instance} k="body" multiline placeholder="Describe the video" /></p>
        </div>
      </Headed>
    )
  }
  return <Headed {...props}>{player}{str(props.instance.data.body) && <p className="mt-5 max-w-[60ch] text-(--pf-muted)"><Field instance={props.instance} k="body" multiline /></p>}</Headed>
}

function Audio(props: BlockProps) {
  const list = items(props).filter((i) => media(i.media))
  return (
    <Headed {...props}>
      {list.length === 0 ? <EmptyHint>Add audio files or SoundCloud / Spotify links.</EmptyHint> : (
        <div className={cn("grid gap-4", v(props) === "grid" && "@3xl:grid-cols-2")}>
          {list.map((i) => {
            const m = media(i.media)!
            return <MediaView key={i.id} media={{ ...m, caption: m.caption || str(i.title) }} ratio={m.kind === "embed" ? "21/9" : undefined} className="rounded-(--pf-radius)" />
          })}
        </div>
      )}
    </Headed>
  )
}

function Downloads(props: BlockProps) {
  const { kit } = props
  const list = items(props)
  return (
    <Headed {...props}>
      {list.length === 0 ? <EmptyHint>Add links to PDFs or documents.</EmptyHint> : (
        <ul className={cn("grid gap-4", v(props) === "cards" && "@3xl:grid-cols-2 @5xl:grid-cols-3")}>
          {list.map((i) => (
            <li key={i.id}>
              <a href={str(i.url) || undefined} target="_blank" rel="noopener noreferrer" className={cn(kit.card, "flex h-full items-start gap-4 p-5 transition-colors hover:border-(--pf-accent)")}>
                <FileText className="mt-0.5 size-6 shrink-0 text-(--pf-accent)" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold"><Field instance={props.instance} k={`items.${i.id}.title`} /></span>
                  {str(i.text) && <span className="mt-1 block fs-14 text-(--pf-muted)">{str(i.text)}</span>}
                </span>
                <ExternalLink className="size-4 shrink-0 text-(--pf-muted)" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      )}
    </Headed>
  )
}

function BeforeAfter(props: BlockProps) {
  const before = media(props.instance.data.before)
  const after = media(props.instance.data.after)
  const [pos, setPos] = useState(50)
  const caption = str(props.instance.data.caption)
  if (!before || !after) return <Headed {...props}><EmptyHint>Add a before and an after image.</EmptyHint></Headed>
  return (
    <Headed {...props}>
      {v(props) === "side" ? (
        <div className="grid gap-5 @3xl:grid-cols-2">
          {[["Before", before], ["After", after]].map(([label, m]) => (
            <figure key={label as string}><MediaView media={m as Media} ratio="4/3" className="rounded-(--pf-radius)" /><figcaption className="mt-2 fs-13 font-semibold text-(--pf-muted)">{label as string}</figcaption></figure>
          ))}
        </div>
      ) : (
        <figure>
          <div className="relative overflow-hidden rounded-(--pf-radius)">
            <MediaView media={after} ratio="16/9" />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}><MediaView media={before} ratio="none" className="size-full" /></div>
            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }} />
            <span className="absolute top-3 left-3 rounded-full bg-black/60 px-2.5 py-1 fs-12 text-white">Before</span>
            <span className="absolute top-3 right-3 rounded-full bg-black/60 px-2.5 py-1 fs-12 text-white">After</span>
          </div>
          <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Compare before and after" className="mt-3 w-full accent-(--pf-accent)" />
        </figure>
      )}
      {caption && <p className="mt-3 fs-14 text-(--pf-muted)"><Field instance={props.instance} k="caption" /></p>}
    </Headed>
  )
}

function Timeline(props: BlockProps) {
  const list = items(props)
  const { kit } = props
  return (
    <Headed {...props}>
      {v(props) === "cards" ? (
        <ol className="grid gap-5 @3xl:grid-cols-2 @5xl:grid-cols-3">
          {list.map((i) => (
            <li key={i.id} className={cn(kit.card, "p-6")}>
              <p className="fs-13 font-semibold text-(--pf-accent)"><Field instance={props.instance} k={`items.${i.id}.year`} /></p>
              <h3 className="mt-2 pf-heading fs-20 font-semibold"><Field instance={props.instance} k={`items.${i.id}.title`} /></h3>
              <p className="mt-2 fs-15 text-(--pf-muted)"><Field instance={props.instance} k={`items.${i.id}.text`} multiline /></p>
            </li>
          ))}
        </ol>
      ) : (
        <ol className="relative max-w-3xl space-y-8 border-l-2 border-(--pf-border) pl-8">
          {list.map((i) => (
            <Reveal as="li" key={i.id} className="relative">
              <span aria-hidden className="absolute top-2 -left-[41px] size-4 rounded-full border-4 border-(--pf-bg) bg-(--pf-accent)" />
              <p className="fs-13 font-semibold text-(--pf-accent)"><Field instance={props.instance} k={`items.${i.id}.year`} /></p>
              <h3 className="mt-1 pf-heading fs-21 font-semibold"><Field instance={props.instance} k={`items.${i.id}.title`} /></h3>
              <p className="mt-1.5 text-(--pf-muted)"><Field instance={props.instance} k={`items.${i.id}.text`} multiline /></p>
            </Reveal>
          ))}
        </ol>
      )}
    </Headed>
  )
}

function Awards(props: BlockProps) {
  const list = items(props)
  const { kit } = props
  return (
    <Headed {...props}>
      {list.length === 0 ? <EmptyHint>Add awards, certificates or achievements.</EmptyHint> : (
        <ul className={cn(v(props) === "grid" ? "grid gap-5 @3xl:grid-cols-2 @5xl:grid-cols-3" : "divide-y divide-(--pf-border) border-y border-(--pf-border)")}>
          {list.map((i) => (
            <li key={i.id} className={v(props) === "grid" ? cn(kit.card, "p-6") : "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4"}>
              <span className="pf-heading fs-18 font-semibold"><Field instance={props.instance} k={`items.${i.id}.title`} /></span>
              <span className={cn("fs-14 text-(--pf-muted)", v(props) === "grid" && "mt-1 block")}>{[str(i.issuer), str(i.year)].filter(Boolean).join(" · ")}</span>
            </li>
          ))}
        </ul>
      )}
    </Headed>
  )
}

function Pricing(props: BlockProps) {
  const { kit, instance } = props
  const tiers = items(props, "tiers")
  if (v(props) === "table") {
    return (
      <Headed {...props}>
        <ul className="divide-y divide-(--pf-border) border-y border-(--pf-border)">
          {tiers.map((t) => (
            <li key={t.id} className="grid gap-3 py-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] @3xl:items-center @3xl:gap-8">
              <div><p className="pf-heading fs-20 font-semibold"><Field instance={instance} k={`tiers.${t.id}.name`} /></p><p className="fs-14 text-(--pf-muted)">{str(t.text)}</p></div>
              <p className="fs-15 text-(--pf-muted)">{str(t.features).split("\n").filter(Boolean).join(" · ")}</p>
              <p className="pf-heading fs-22 font-semibold"><Field instance={instance} k={`tiers.${t.id}.price`} /> <span className="fs-13 font-normal text-(--pf-muted)">{str(t.period)}</span></p>
            </li>
          ))}
        </ul>
      </Headed>
    )
  }
  return (
    <Headed {...props}>
      <div className={cn("grid gap-5", tiers.length >= 3 ? "@3xl:grid-cols-2 @5xl:grid-cols-3" : "@3xl:grid-cols-2")}>
        {tiers.map((t) => (
          <Reveal as="article" key={t.id} className={cn(kit.card, "flex flex-col p-7", t.highlight === true && "ring-2 ring-(--pf-accent)")}>
            <h3 className="pf-heading fs-20 font-semibold"><Field instance={instance} k={`tiers.${t.id}.name`} /></h3>
            {str(t.text) && <p className="mt-1.5 fs-15 text-(--pf-muted)"><Field instance={instance} k={`tiers.${t.id}.text`} multiline /></p>}
            <p className="mt-6 pf-heading fs-[clamp(1.75rem,3cqi,2.4rem)] leading-none font-semibold"><Field instance={instance} k={`tiers.${t.id}.price`} />
              {str(t.period) && <span className="ml-1.5 fs-14 font-normal text-(--pf-muted)">{str(t.period)}</span>}</p>
            <ul className="mt-6 flex-1 space-y-2 fs-15">
              {str(t.features).split("\n").filter(Boolean).map((f, i) => <li key={i} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0 text-(--pf-accent)" aria-hidden />{f}</li>)}
            </ul>
            {str(t.buttonLabel) && <Action url="" className={cn(t.highlight === true ? kit.primary : kit.secondary, "mt-7 justify-center")}>{str(t.buttonLabel)}</Action>}
          </Reveal>
        ))}
      </div>
    </Headed>
  )
}

function Cta(props: BlockProps) {
  const { instance, kit } = props
  const d = instance.data
  const button = str(d.buttonLabel) && <Action url={str(d.buttonUrl)} className={v(props) === "banner" ? cn(kit.primary, "bg-(--pf-on-accent) text-(--pf-accent)") : kit.primary}><Field instance={instance} k="buttonLabel" /></Action>
  if (v(props) === "minimal") {
    return (
      <kit.Section id={instance.id}>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="pf-heading fs-[clamp(1.75rem,3.6cqi,2.75rem)] leading-tight font-semibold"><Field instance={instance} k="title" /></h2>
          <p className="mt-3 text-(--pf-muted)"><Field instance={instance} k="text" multiline /></p>
          <div className="mt-7 flex justify-center">{button}</div>
        </div>
      </kit.Section>
    )
  }
  if (v(props) === "split") {
    return (
      <kit.Section id={instance.id}>
        <div className={cn(kit.card, "flex flex-col items-start justify-between gap-6 p-8 @4xl:flex-row @4xl:items-center @4xl:p-10")}>
          <div className="max-w-2xl"><h2 className="pf-heading fs-[clamp(1.6rem,3.2cqi,2.4rem)] leading-tight font-semibold"><Field instance={instance} k="title" /></h2><p className="mt-2 text-(--pf-muted)"><Field instance={instance} k="text" multiline /></p></div>
          {button}
        </div>
      </kit.Section>
    )
  }
  return (
    <kit.Section id={instance.id}>
      <div className="rounded-(--pf-radius) bg-(--pf-accent) px-6 py-14 text-center text-(--pf-on-accent) @3xl:px-14">
        <h2 className="mx-auto max-w-2xl pf-heading fs-[clamp(1.75rem,3.8cqi,3rem)] leading-tight font-semibold text-balance"><Field instance={instance} k="title" /></h2>
        <p className="mx-auto mt-3 max-w-xl opacity-85"><Field instance={instance} k="text" multiline /></p>
        <div className="mt-8 flex justify-center">{button}</div>
      </div>
    </kit.Section>
  )
}

function Logos(props: BlockProps) {
  const list = items(props)
  const tile = (i: Item) => {
    const logo = media(i.logo)
    return logo ? <MediaView media={logo} ratio="none" fit="contain" className="h-10 w-28 opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0" />
      : <span className="pf-heading fs-20 font-semibold whitespace-nowrap text-(--pf-muted)">{str(i.name)}</span>
  }
  return (
    <Headed {...props}>
      {list.length === 0 ? <EmptyHint>Add the clients or companies you&apos;ve worked with.</EmptyHint>
        : v(props) === "strip" ? (
          <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
            <div className="flex w-max animate-pf-marquee items-center gap-14">{[...list, ...list].map((i, n) => <span key={`${i.id}-${n}`} aria-hidden={n >= list.length}>{tile(i)}</span>)}</div>
          </div>
        ) : <ul className="grid grid-cols-2 items-center gap-x-8 gap-y-10 @3xl:grid-cols-4 @5xl:grid-cols-6">{list.map((i) => <li key={i.id} className="flex justify-center">{tile(i)}</li>)}</ul>}
    </Headed>
  )
}

function Badges(props: BlockProps) {
  const { instance, kit } = props
  const list = items(props)
  return (
    <kit.Section id={instance.id} className="py-10 @4xl:py-12">
      <ul className={cn(v(props) === "cards" ? "grid gap-4 @3xl:grid-cols-2 @5xl:grid-cols-4" : "flex flex-wrap justify-center gap-3")}>
        {list.map((i) => (
          <li key={i.id} className={v(props) === "cards" ? cn(kit.card, "p-5") : "flex items-center gap-2.5 rounded-full border border-(--pf-border) px-4 py-2"}>
            <Check className={cn("shrink-0 text-(--pf-accent)", v(props) === "cards" ? "mb-3 size-5" : "size-4")} aria-hidden />
            <span><span className="font-semibold"><Field instance={instance} k={`items.${i.id}.label`} /></span>{str(i.text) && <span className={cn("fs-14 text-(--pf-muted)", v(props) === "cards" ? "mt-1 block" : "ml-2")}>{str(i.text)}</span>}</span>
          </li>
        ))}
      </ul>
    </kit.Section>
  )
}

function RichText(props: BlockProps) {
  return (
    <Headed {...props}>
      <div className={cn("space-y-4 fs-17 leading-relaxed", v(props) === "narrow" && "max-w-[68ch]")}>
        <p className="whitespace-pre-line"><Field instance={props.instance} k="body" multiline /></p>
      </div>
    </Headed>
  )
}

function ImageText(props: BlockProps) {
  const { instance, kit } = props
  const d = instance.data
  const m = media(d.media)
  return (
    <kit.Section id={instance.id}>
      <div className="grid items-center gap-10 @4xl:grid-cols-2 @4xl:gap-16">
        <div className={cn(v(props) === "imageRight" && "@4xl:order-2")}>
          {m ? <MediaView media={m} ratio={m.kind === "image" ? "4/3" : undefined} className="rounded-(--pf-radius)" /> : <EmptyHint>Add an image or video.</EmptyHint>}
        </div>
        <div>
          {str(d.eyebrow) && <p className="fs-13 font-semibold tracking-wide text-(--pf-accent) uppercase"><Field instance={instance} k="eyebrow" /></p>}
          <h2 className="mt-3 pf-heading fs-[clamp(1.75rem,3.4cqi,2.6rem)] leading-tight font-semibold"><Field instance={instance} k="title" /></h2>
          <p className="mt-4 fs-17 text-(--pf-muted)"><Field instance={instance} k="body" multiline /></p>
          {str(d.buttonLabel) && <div className="mt-7"><Action url={str(d.buttonUrl)} className={kit.primary}>{str(d.buttonLabel)}</Action></div>}
        </div>
      </div>
    </kit.Section>
  )
}

function FullImage(props: BlockProps) {
  const { instance, kit } = props
  const m = media(instance.data.media)
  const caption = str(instance.data.caption)
  if (v(props) === "bleed") {
    return (
      <figure>
        {m ? <MediaView media={m} ratio={m.kind === "image" ? "21/9" : undefined} /> : <div className="p-6"><EmptyHint>Add an image or video.</EmptyHint></div>}
        {caption && <figcaption className="px-5 py-3 text-center fs-13 text-(--pf-muted)">{caption}</figcaption>}
      </figure>
    )
  }
  return (
    <kit.Section id={instance.id} className="py-10 @4xl:py-14">
      {m ? <MediaView media={m} ratio={m.kind === "image" ? "16/9" : undefined} className="rounded-(--pf-radius)" /> : <EmptyHint>Add an image or video.</EmptyHint>}
      {caption && <p className="mt-3 fs-13 text-(--pf-muted)">{caption}</p>}
    </kit.Section>
  )
}

function Quote(props: BlockProps) {
  const { instance, kit } = props
  const d = instance.data
  const by = [str(d.author), str(d.role)].filter(Boolean).join(", ")
  const quote = <blockquote className="pf-heading leading-snug">“<Field instance={instance} k="quote" multiline />”</blockquote>
  return (
    <kit.Section id={instance.id}>
      {v(props) === "card" ? (
        <figure className={cn(kit.card, "mx-auto max-w-3xl border-l-4 border-l-(--pf-accent) p-8 fs-22")}>{quote}{by && <figcaption className="mt-5 fs-14 text-(--pf-muted)">— {by}</figcaption>}</figure>
      ) : (
        <figure className="mx-auto max-w-4xl text-center fs-[clamp(1.6rem,3.8cqi,3rem)]">{quote}{by && <figcaption className="mt-6 fs-15 text-(--pf-muted)">— {by}</figcaption>}</figure>
      )}
    </kit.Section>
  )
}

function Articles(props: BlockProps) {
  const { kit, instance } = props
  const list = items(props)
  return (
    <Headed {...props}>
      {list.length === 0 ? <EmptyHint>Add links to your posts or published articles.</EmptyHint>
        : v(props) === "cards" ? (
          <div className="grid gap-5 @3xl:grid-cols-2 @5xl:grid-cols-3">
            {list.map((i) => (
              <a key={i.id} href={str(i.url) || undefined} target="_blank" rel="noopener noreferrer" className={cn(kit.card, "group flex flex-col p-6 transition-colors hover:border-(--pf-accent)")}>
                <span className="fs-12 font-semibold tracking-wide text-(--pf-accent) uppercase">{[str(i.source), str(i.date)].filter(Boolean).join(" · ")}</span>
                <span className="mt-3 pf-heading fs-20 leading-snug font-semibold group-hover:text-(--pf-accent)"><Field instance={instance} k={`items.${i.id}.title`} /></span>
                {str(i.text) && <span className="mt-2 fs-15 text-(--pf-muted)">{str(i.text)}</span>}
              </a>
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-(--pf-border) border-y border-(--pf-border)">
            {list.map((i) => (
              <li key={i.id}>
                <a href={str(i.url) || undefined} target="_blank" rel="noopener noreferrer" className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                  <span className="pf-heading fs-20 font-semibold group-hover:text-(--pf-accent)"><Field instance={instance} k={`items.${i.id}.title`} /></span>
                  <span className="fs-14 text-(--pf-muted)">{[str(i.source), str(i.date)].filter(Boolean).join(" · ")}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
    </Headed>
  )
}

function Social(props: BlockProps) {
  const { profile } = useContent()
  const large = v(props) === "large"
  return (
    <Headed {...props}>
      {profile.socials.length === 0 ? <EmptyHint>Add social links in your contact details.</EmptyHint>
        : <SocialLinks className={large ? "flex-col gap-3 pf-heading fs-[clamp(1.5rem,3cqi,2.4rem)] font-semibold" : "gap-x-8 fs-17 font-medium"} />}
    </Headed>
  )
}

function BookCall(props: BlockProps) {
  const { instance, kit } = props
  const { profile } = useContent()
  const url = str(instance.data.url) || profile.bookingUrl
  const button = <Action url={url} className={kit.primary}><Field instance={instance} k="buttonLabel" /></Action>
  return (
    <kit.Section id={instance.id}>
      <div className={cn(v(props) === "banner" ? "flex flex-col items-start justify-between gap-6 rounded-(--pf-radius) bg-(--pf-soft) p-8 @4xl:flex-row @4xl:items-center" : cn(kit.card, "mx-auto max-w-2xl p-8 text-center @3xl:p-12"))}>
        <div>
          <h2 className="pf-heading fs-[clamp(1.6rem,3.2cqi,2.4rem)] leading-tight font-semibold"><Field instance={instance} k="title" /></h2>
          <p className="mt-2 text-(--pf-muted)"><Field instance={instance} k="text" multiline /></p>
        </div>
        <div className={cn(v(props) !== "banner" && "mt-7 flex justify-center")}>{button}</div>
      </div>
    </kit.Section>
  )
}

function Newsletter(props: BlockProps) {
  const { instance, kit } = props
  const url = str(instance.data.url)
  return (
    <kit.Section id={instance.id}>
      <div className={cn("flex flex-col gap-6 @4xl:flex-row @4xl:items-center @4xl:justify-between", v(props) === "card" && cn(kit.card, "p-8"))}>
        <div className="max-w-xl">
          <h2 className="pf-heading fs-[clamp(1.5rem,3cqi,2.2rem)] leading-tight font-semibold"><Field instance={instance} k="title" /></h2>
          <p className="mt-2 text-(--pf-muted)"><Field instance={instance} k="text" multiline /></p>
        </div>
        {url ? <Action url={url} className={kit.primary}>{str(instance.data.buttonLabel) || "Subscribe"}</Action> : <EmptyHint>Add your newsletter sign-up link.</EmptyHint>}
      </div>
    </kit.Section>
  )
}

function Accordion(props: BlockProps) {
  const { kit, instance } = props
  const cards = v(props) === "cards"
  return (
    <Headed {...props}>
      <div className={cn("max-w-3xl", cards ? "space-y-3" : "border-t border-(--pf-border)")}>
        {items(props).map((i) => (
          <details key={i.id} className={cn("group", cards ? cn(kit.card, "p-5") : "border-b border-(--pf-border) py-5")}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 fs-18 font-medium [&::-webkit-details-marker]:hidden">
              <span><Field instance={instance} k={`items.${i.id}.title`} /></span>
              <span aria-hidden className="text-(--pf-accent) transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 whitespace-pre-line text-(--pf-muted)">{str(i.text)}</p>
          </details>
        ))}
      </div>
    </Headed>
  )
}

function Tabs(props: BlockProps) {
  const list = items(props)
  const [active, setActive] = useState(0)
  const current = list[Math.min(active, list.length - 1)]
  const pills = v(props) === "pills"
  return (
    <Headed {...props}>
      <div role="tablist" aria-label={str(props.instance.data.title) || "Tabs"} className={cn("flex flex-wrap gap-2", !pills && "gap-6 border-b border-(--pf-border)")}>
        {list.map((i, n) => (
          <button key={i.id} type="button" role="tab" aria-selected={n === active} onClick={() => setActive(n)}
            className={pills ? "rounded-(--pf-radius-btn) border border-(--pf-border) px-4 py-2 fs-15 font-medium aria-selected:border-(--pf-accent) aria-selected:bg-(--pf-accent) aria-selected:text-(--pf-on-accent)"
              : "-mb-px border-b-2 border-transparent pb-3 fs-15 font-medium text-(--pf-muted) aria-selected:border-(--pf-accent) aria-selected:text-(--pf-text)"}>
            {str(i.title)}
          </button>
        ))}
      </div>
      {current && <div role="tabpanel" className="mt-6 max-w-3xl whitespace-pre-line fs-17 text-(--pf-muted)">{str(current.text)}</div>}
    </Headed>
  )
}

function Buttons(props: BlockProps) {
  const { instance, kit } = props
  return (
    <kit.Section id={instance.id} className="py-8 @4xl:py-10">
      <div className={cn("flex flex-wrap gap-3", v(props) === "center" && "justify-center")}>
        {items(props).map((i) => (
          <Action key={i.id} url={str(i.url)} className={i.style === "secondary" ? kit.secondary : kit.primary}><Field instance={instance} k={`items.${i.id}.label`} /></Action>
        ))}
      </div>
    </kit.Section>
  )
}

function Divider(props: BlockProps) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 py-6 @2xl:px-8">
      {v(props) === "dots" ? <p aria-hidden className="text-center fs-20 tracking-[0.6em] text-(--pf-muted)">•••</p> : <hr className="border-(--pf-border)" />}
    </div>
  )
}

function Spacer(props: BlockProps) {
  return <div aria-hidden className={cn(v(props) === "sm" ? "h-8" : v(props) === "lg" ? "h-32" : "h-16")} />
}

export const libraryRenderers: Record<string, FC<BlockProps>> = {
  availability: Availability,
  summary: Summary,
  gallery: Gallery,
  video: Video,
  audio: Audio,
  downloads: Downloads,
  beforeAfter: BeforeAfter,
  timeline: Timeline,
  awards: Awards,
  pricing: Pricing,
  cta: Cta,
  logos: Logos,
  badges: Badges,
  richText: RichText,
  imageText: ImageText,
  fullImage: FullImage,
  quote: Quote,
  articles: Articles,
  social: Social,
  bookCall: BookCall,
  newsletter: Newsletter,
  columns: ColumnsBlock,
  accordion: Accordion,
  tabs: Tabs,
  buttons: Buttons,
  divider: Divider,
  spacer: Spacer,
}
