"use client"

import type { KeyboardEvent } from "react"
import { cn } from "@/lib/utils"
import { useSite } from "./context"

/** Edit path for a section heading field: built-ins store it in content.headings, library blocks in their data. */
export const headingPath = (id: string, field: "eyebrow" | "title" | "intro") => `heading:${id}:${field}`

/**
 * Text that visitors see as plain text and editors can change in place.
 * Commits on blur; Enter finishes (Shift+Enter for a new line when `multiline`); Escape cancels.
 */
export function Editable({ path, value, multiline, placeholder = "Type here", className }: {
  path: string
  value: string
  multiline?: boolean
  placeholder?: string
  className?: string
}) {
  const { editor } = useSite()
  if (!editor?.editing) return <>{value}</>

  function onKeyDown(e: KeyboardEvent<HTMLSpanElement>) {
    if (e.key === "Escape") {
      e.currentTarget.textContent = value
      e.currentTarget.blur()
    } else if (e.key === "Enter" && !(multiline && e.shiftKey)) {
      e.preventDefault()
      e.currentTarget.blur()
    }
  }

  return (
    <span
      // Re-mount when the stored value changes elsewhere (undo, panel edits).
      key={value}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-label="Edit text"
      aria-multiline={multiline || undefined}
      data-editable={path}
      data-placeholder={placeholder}
      spellCheck
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        const next = (e.currentTarget.textContent ?? "").replace(/ /g, " ")
        if (next !== value) editor.editText(path, multiline ? next : next.replace(/\s*\n\s*/g, " "))
      }}
      className={cn(
        "cursor-text rounded-[3px] outline-offset-2 transition-[outline-color] hover:outline-1 hover:outline-dashed hover:outline-sky-500 focus:outline-2 focus:outline-sky-500 focus:outline-solid",
        "empty:before:text-current/40 empty:before:content-[attr(data-placeholder)]",
        multiline && "whitespace-pre-line",
        className,
      )}
    >
      {value}
    </span>
  )
}
