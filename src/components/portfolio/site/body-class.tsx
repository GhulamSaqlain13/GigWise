"use client"

import { useEffect } from "react"

/** Adds classes to <body> while mounted, so portalled UI (dialogs, sheets) sees them too. */
export function BodyClass({ className }: { className: string }) {
  useEffect(() => {
    const list = className.split(/\s+/).filter(Boolean)
    document.body.classList.add(...list)
    return () => document.body.classList.remove(...list)
  }, [className])
  return null
}
