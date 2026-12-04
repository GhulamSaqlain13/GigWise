"use client"

import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react"
import { motion } from "motion/react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus, X } from "lucide-react"
import type { Media } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { useSite } from "./context"
import { MediaView } from "./media"
import { availabilityLabel, useContent } from "./use-content"

/** Fade/slide in once when scrolled into view. Off when the user prefers reduced motion. */
export function Reveal({ children, className, delay = 0, y = 18, as = "div" }: {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  as?: "div" | "li" | "section" | "article"
}) {
  const { animate } = useSite()
  // Same element on server and client (no hydration mismatch); <MotionConfig
  // reducedMotion="user"> in PortfolioSite drops the movement for users who ask.
  const M = motion[as]
  return (
    <M
      className={className}
      initial={animate ? { opacity: 0, y } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  )
}

/** Marks illustrative content (demo testimonials, figures, projects). */
export function SampleTag({ className }: { className?: string }) {
  return (
    <span
      title="Sample content: illustrative, not a real client claim"
      className={cn("inline-flex items-center rounded-full border border-current/30 px-2 py-0.5 fs-10 font-semibold tracking-wide uppercase opacity-70", className)}
    >
      Sample
    </span>
  )
}

/** One-line footnote under a group that contains sample items. */
export function SampleNote({ show, className, children = "Items marked Sample are illustrative placeholders, not real client results." }: {
  show: boolean
  className?: string
  children?: ReactNode
}) {
  if (!show) return null
  return <p className={cn("fs-12 text-(--pf-muted)", className)}>{children}</p>
}

export function AvailabilityDot({ className, withNote = true }: { className?: string; withNote?: boolean }) {
  const { profile } = useContent()
  const tone = profile.availability === "available" ? "bg-emerald-500" : profile.availability === "limited" ? "bg-amber-500" : "bg-zinc-400"
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="relative flex size-2">
        {profile.availability === "available" && <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", tone)} />}
        <span className={cn("relative inline-flex size-2 rounded-full", tone)} />
      </span>
      <span>{withNote && profile.availabilityNote ? profile.availabilityNote : availabilityLabel[profile.availability]}</span>
    </span>
  )
}

export function SocialLinks({ className, linkClassName, arrow = true }: { className?: string; linkClassName?: string; arrow?: boolean }) {
  const { profile } = useContent()
  const links = profile.socials.filter((s) => s.url && s.label)
  if (!links.length) return null
  return (
    <ul className={cn("flex flex-wrap gap-x-5 gap-y-2", className)}>
      {links.map((s) => (
        <li key={s.id}>
          <a href={s.url} target="_blank" rel="noopener noreferrer me" className={cn("inline-flex items-center gap-1 hover:text-(--pf-accent)", linkClassName)}>
            {s.label}
            {arrow && <ArrowUpRight className="size-3.5" aria-hidden />}
          </a>
        </li>
      ))}
    </ul>
  )
}

type FormClasses = { form?: string; label?: string; input?: string; button?: string; note?: string }

/**
 * Contact form without a backend: it composes an email in the visitor's mail app.
 * Says so plainly; hosted form delivery arrives with publishing.
 */
export function ContactForm({ classes = {}, buttonLabel = "Send message" }: { classes?: FormClasses; buttonLabel?: string }) {
  const { profile } = useContent()
  const id = useId()
  const [error, setError] = useState("")
  if (!profile.email) {
    return <p className={classes.note}>Add an email address in the editor to enable this form.</p>
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get("name") ?? "").trim()
    const message = String(data.get("message") ?? "").trim()
    if (!name || !message) {
      setError("Please add your name and a short message.")
      return
    }
    setError("")
    const subject = `Project enquiry from ${name}`
    const body = `${message}\n\n— ${name}${data.get("from") ? ` (${data.get("from")})` : ""}`
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }
  const field = (name: string, label: string, el: ReactNode) => (
    <label htmlFor={`${id}-${name}`} className="block">
      <span className={cn("mb-1.5 block", classes.label)}>{label}</span>
      {el}
    </label>
  )
  return (
    <form onSubmit={submit} noValidate className={cn("grid gap-4", classes.form)}>
      <div className="grid gap-4 @2xl:grid-cols-2">
        {field("name", "Your name", <input id={`${id}-name`} name="name" autoComplete="name" className={classes.input} />)}
        {field("from", "Your email", <input id={`${id}-from`} name="from" type="email" autoComplete="email" className={classes.input} />)}
      </div>
      {field("message", "Project details", <textarea id={`${id}-message`} name="message" rows={5} className={classes.input} />)}
      {error && <p role="alert" className="fs-13 text-red-600">{error}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className={classes.button}>{buttonLabel}</button>
        <span className={cn("fs-12 text-(--pf-muted)", classes.note)}>Opens your email app with the message ready to send.</span>
      </div>
    </form>
  )
}

/** Native details/summary FAQ: accessible and works without JavaScript. */
export function FaqList({ className, itemClassName, questionClassName, answerClassName }: {
  className?: string
  itemClassName?: string
  questionClassName?: string
  answerClassName?: string
}) {
  const { faqs } = useContent()
  return (
    <div className={className}>
      {faqs.map((f) => (
        <details key={f.id} className={cn("group", itemClassName)}>
          <summary className={cn("flex cursor-pointer list-none items-start justify-between gap-6 [&::-webkit-details-marker]:hidden", questionClassName)}>
            <span>{f.question}</span>
            <Plus className="mt-1 size-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          <p className={cn("mt-3 max-w-[68ch] text-(--pf-muted)", answerClassName)}>{f.answer}</p>
        </details>
      ))}
    </div>
  )
}

/** Full-screen media viewer with arrow-key navigation. */
export function Lightbox({ items, index, onClose, onIndex }: {
  items: Media[]
  index: number | null
  onClose: () => void
  onIndex: (i: number) => void
}) {
  const open = index !== null
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight") onIndex(((index ?? 0) + 1) % items.length)
      if (e.key === "ArrowLeft") onIndex(((index ?? 0) - 1 + items.length) % items.length)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, index, items.length, onClose, onIndex])
  if (!open) return null
  const item = items[index]
  const btn = "grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
  return (
    <div role="dialog" aria-modal="true" aria-label="Image viewer" className="fixed inset-0 z-50 flex flex-col bg-black/95 p-4 text-white">
      <div className="flex items-center justify-between">
        <span className="pf-mono fs-12 opacity-70">{index + 1} / {items.length}</span>
        <button type="button" autoFocus onClick={onClose} aria-label="Close viewer" className={btn}><X className="size-5" aria-hidden /></button>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center gap-3 py-4">
        {items.length > 1 && (
          <button type="button" onClick={() => onIndex((index - 1 + items.length) % items.length)} aria-label="Previous" className={cn(btn, "hidden @2xl:grid")}>
            <ArrowLeft className="size-5" aria-hidden />
          </button>
        )}
        <MediaView key={item.src} media={item} ratio="none" fit="contain" className="h-full w-full max-w-6xl" eager />
        {items.length > 1 && (
          <button type="button" onClick={() => onIndex((index + 1) % items.length)} aria-label="Next" className={cn(btn, "hidden @2xl:grid")}>
            <ArrowRight className="size-5" aria-hidden />
          </button>
        )}
      </div>
      <div className="flex items-center justify-between gap-4">
        <p className="fs-13 opacity-80">{item.caption || item.alt}</p>
        {items.length > 1 && (
          <div className="flex gap-2 @2xl:hidden">
            <button type="button" onClick={() => onIndex((index - 1 + items.length) % items.length)} aria-label="Previous" className={btn}><ArrowLeft className="size-5" aria-hidden /></button>
            <button type="button" onClick={() => onIndex((index + 1) % items.length)} aria-label="Next" className={btn}><ArrowRight className="size-5" aria-hidden /></button>
          </div>
        )}
      </div>
    </div>
  )
}

/** Locks page scroll while a full-screen menu is open. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    const el = document.querySelector<HTMLElement>("[data-site-scroller]") ?? document.documentElement
    const prev = el.style.overflow
    el.style.overflow = "hidden"
    return () => {
      el.style.overflow = prev
    }
  }, [locked])
}
