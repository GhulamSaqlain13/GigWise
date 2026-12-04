"use client"

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { cn } from "@/lib/utils"

export type Device = "desktop" | "tablet" | "mobile"

export const devices: Record<Device, { label: string; width: number; height: number }> = {
  desktop: { label: "Desktop", width: 1280, height: 800 },
  tablet: { label: "Tablet", width: 768, height: 1024 },
  mobile: { label: "Mobile", width: 390, height: 844 },
}

/**
 * Renders a site at a real device width, scaled to fit. The transformed outer box
 * is the containing block for position:fixed, and the inner box scrolls, so
 * sticky headers, full-screen menus and lightboxes behave like a real viewport.
 */
export function DeviceFrame({ device, children, scrollerRef, fitHeight, zoom, className }: {
  device: Device
  /** Fixed zoom (1 = 100%) instead of fitting the width. */
  zoom?: number
  children: (viewportHeight: string) => ReactNode
  scrollerRef?: RefObject<HTMLDivElement | null>
  /** Also shrink to fit the available height (full-screen previews). */
  fitHeight?: boolean
  className?: string
}) {
  const host = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const { width, height: deviceHeight } = devices[device]

  useLayoutEffect(() => {
    const el = host.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setBox({ w: entry.contentRect.width, h: entry.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const scaleW = box.w ? (zoom ?? Math.min(1, box.w / width)) : 0
  const scale = fitHeight && box.h ? Math.min(scaleW, box.h / deviceHeight) : scaleW
  // In the editor the frame fills the panel height; the device height adapts to it.
  const height = fitHeight ? deviceHeight : Math.max(480, Math.round((box.h || deviceHeight) / (scale || 1)))
  const framed = device !== "desktop"

  return (
    <div ref={host} className={cn("relative flex min-h-0 justify-center", zoom && "justify-start overflow-x-auto", className)}>
      {scale > 0 && (
        <div
          className={cn("shrink-0 overflow-hidden bg-white", framed && "rounded-[22px] shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_24px_60px_-24px_rgb(0_0_0/0.35)]")}
          style={{ width: width * scale, height: height * scale }}
        >
          <div className="origin-top-left" style={{ width, height, transform: `scale(${scale})` }}>
            <div ref={scrollerRef} data-site-scroller className="h-full overflow-x-hidden overflow-y-auto overscroll-contain">
              {children(`${height}px`)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
