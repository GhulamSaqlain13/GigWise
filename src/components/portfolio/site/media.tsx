"use client"

/* eslint-disable @next/next/no-img-element -- user media from any origin, sized by the template */
import { useRef, useState, type CSSProperties, type ReactNode } from "react"
import { FileText, Pause, Play } from "lucide-react"
import type { Media, Project, Ratio } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"

/** Turn a share link into an embeddable player URL. Only known hosts are allowed. */
export function embedSrc(raw: string): string | null {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (url.protocol !== "https:") return null
  const host = url.hostname.replace(/^www\./, "")
  const path = url.pathname.split("/").filter(Boolean)
  if (host === "youtube.com" && url.searchParams.get("v")) return `https://www.youtube-nocookie.com/embed/${url.searchParams.get("v")}`
  if (host === "youtube.com" && path[0] === "embed" && path[1]) return `https://www.youtube-nocookie.com/embed/${path[1]}`
  if (host === "youtu.be" && path[0]) return `https://www.youtube-nocookie.com/embed/${path[0]}`
  if (host === "vimeo.com" && /^\d+$/.test(path[0] ?? "")) return `https://player.vimeo.com/video/${path[0]}`
  if (host === "player.vimeo.com") return url.toString()
  if (host === "sketchfab.com") {
    const id = path[0] === "models" ? path[1] : path[0] === "3d-models" ? path[1]?.split("-").pop() : undefined
    return id ? `https://sketchfab.com/models/${id}/embed` : null
  }
  if (host === "loom.com" && path[0] === "share" && path[1]) return `https://www.loom.com/embed/${path[1]}`
  if (host === "open.spotify.com" && path.length >= 2) return `https://open.spotify.com/embed/${path.filter((p) => p !== "embed").join("/")}`
  if (host === "soundcloud.com") return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url.toString())}`
  return null
}

const ratioValue = (r?: Ratio) => (r && r !== "auto" ? r.replace("/", " / ") : undefined)

type MediaViewProps = {
  media: Media
  className?: string
  /** Force a ratio (template layout) or "none" to fill the parent. */
  ratio?: Ratio | "none"
  fit?: "cover" | "contain"
  /** Background showreel: autoplay muted loop, no controls. */
  ambient?: boolean
  eager?: boolean
  imgClassName?: string
}

export function MediaView({ media, className, ratio, fit = "cover", ambient, eager, imgClassName }: MediaViewProps) {
  const r = ratio === "none" ? undefined : ratioValue(ratio ?? media.ratio ?? (media.kind === "video" || media.kind === "embed" ? "16/9" : undefined))
  const style: CSSProperties | undefined = r ? { aspectRatio: r } : undefined
  const fill = cn("block size-full", fit === "cover" ? "object-cover" : "object-contain")

  if (media.kind === "image") {
    return (
      <div className={cn("overflow-hidden", className)} style={style}>
        <img src={media.src} alt={media.alt} loading={eager ? "eager" : "lazy"} decoding="async" className={cn(fill, imgClassName)} />
      </div>
    )
  }
  if (media.kind === "video") {
    return (
      <div className={cn("overflow-hidden bg-black", className)} style={style}>
        {ambient ? (
          <video src={media.src} poster={media.poster} autoPlay muted loop playsInline aria-label={media.alt} className={fill} />
        ) : (
          <video src={media.src} poster={media.poster} controls playsInline preload="metadata" aria-label={media.alt} className={cn(fill, "object-contain")} />
        )}
      </div>
    )
  }
  if (media.kind === "embed") {
    const src = embedSrc(media.src)
    if (!src) return <MediaUnavailable className={className} style={style} label={media.alt} />
    return (
      <div className={cn("overflow-hidden bg-black", className)} style={style}>
        <iframe
          src={src}
          title={media.alt || "Embedded media"}
          loading="lazy"
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media; xr-spatial-tracking"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          className="size-full border-0"
        />
      </div>
    )
  }
  if (media.kind === "audio") return <AudioPlayer media={media} className={className} />
  return <DocumentCard media={media} className={className} />
}

function MediaUnavailable({ className, style, label }: { className?: string; style?: CSSProperties; label: string }) {
  return (
    <div className={cn("grid place-items-center bg-(--pf-surface) p-6 text-center fs-13 text-(--pf-muted)", className)} style={style}>
      {label || "This media link can't be embedded."}
    </div>
  )
}

function format(t: number) {
  if (!Number.isFinite(t)) return "0:00"
  return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`
}

/** Audio with template-coloured controls; the native element stays the source of truth. */
export function AudioPlayer({ media, className }: { media: Media; className?: string }) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  return (
    <div className={cn("flex items-center gap-4 border border-(--pf-border) bg-(--pf-surface) p-4 [border-radius:var(--pf-radius)]", className)}>
      <audio
        ref={ref}
        src={media.src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />
      <button
        type="button"
        onClick={() => (playing ? ref.current?.pause() : void ref.current?.play())}
        aria-label={playing ? `Pause ${media.alt}` : `Play ${media.alt}`}
        className="grid size-12 shrink-0 place-items-center rounded-full bg-(--pf-accent) text-(--pf-on-accent) transition-transform hover:scale-105"
      >
        {playing ? <Pause className="size-5" aria-hidden /> : <Play className="ml-0.5 size-5" aria-hidden />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate fs-14 font-medium">{media.caption || media.alt}</p>
        <div className="mt-2 flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={time}
            aria-label="Seek"
            onChange={(e) => {
              if (ref.current) ref.current.currentTime = Number(e.target.value)
            }}
            className="h-1 flex-1 cursor-pointer accent-(--pf-accent)"
          />
          <span className="pf-mono fs-11 text-(--pf-muted) tabular-nums">{format(time)} / {format(duration)}</span>
        </div>
      </div>
    </div>
  )
}

function DocumentCard({ media, className }: { media: Media; className?: string }) {
  return (
    <a
      href={media.src}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("flex items-center gap-4 border border-(--pf-border) bg-(--pf-surface) p-4 transition-colors hover:border-(--pf-accent) [border-radius:var(--pf-radius)]", className)}
    >
      <FileText className="size-8 shrink-0 text-(--pf-accent)" aria-hidden />
      <span className="min-w-0">
        <span className="block truncate fs-14 font-medium">{media.caption || media.alt || "Document"}</span>
        <span className="block fs-12 text-(--pf-muted)">Opens in a new tab</span>
      </span>
    </a>
  )
}

/** Best still image for a project card: cover image, video poster, or first gallery image. */
export function coverImage(project: Project): Media | null {
  const c = project.cover
  if (c?.kind === "image") return c
  if (c?.kind === "video" && c.poster) return { kind: "image", src: c.poster, alt: c.alt, ratio: c.ratio }
  return project.gallery.find((m) => m.kind === "image") ?? null
}

/** Project cover, or a typographic stand-in so text-only work still looks intentional. */
export function ProjectCover({ project, className, ratio, imgClassName, fallback }: {
  project: Project
  className?: string
  ratio?: Ratio | "none"
  imgClassName?: string
  fallback?: ReactNode
}) {
  const media = coverImage(project)
  if (media) return <MediaView media={media} ratio={ratio} className={className} imgClassName={imgClassName} />
  const r = ratio === "none" ? undefined : ratioValue(ratio ?? "4/3")
  return (
    <div
      aria-hidden
      className={cn("relative grid place-items-center overflow-hidden bg-(--pf-soft) p-6 text-center", className)}
      style={r ? { aspectRatio: r } : undefined}
    >
      {fallback ?? (
        <span className="pf-heading line-clamp-3 max-w-[16ch] fs-[clamp(1.25rem,3.4cqi,2.25rem)] leading-tight font-semibold text-(--pf-accent)">
          {project.title}
        </span>
      )}
    </div>
  )
}
