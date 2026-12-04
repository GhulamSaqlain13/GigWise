"use client"

import { Plus } from "lucide-react"
import { blockUid, elementLabels, ELEMENT_KINDS, sanitizeColumns, type ElementKind, type FieldDef } from "@/lib/portfolio/blocks"
import { addElement } from "@/lib/portfolio/editing"
import type { Media } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"
import { Area, Check, ListEditor, MediaField, Select, Text } from "../editor/fields"
import { useEditor } from "./store"

type Data = Record<string, unknown>
const s = (v: unknown) => (typeof v === "string" ? v : "")

/** Form generated from a block's field definitions. */
export function SchemaForm({ fields, data, onChange, blockId }: {
  fields: FieldDef[]
  data: Data
  onChange: (patch: Data, key: string) => void
  blockId?: string
}) {
  return (
    <div className="space-y-4">
      {fields.map((f) => <FieldControl key={f.key} field={f} value={data[f.key]} onChange={(v) => onChange({ [f.key]: v }, f.key)} blockId={blockId} />)}
    </div>
  )
}

function FieldControl({ field: f, value, onChange, blockId }: { field: FieldDef; value: unknown; onChange: (v: unknown) => void; blockId?: string }) {
  switch (f.kind) {
    case "text":
    case "url":
      return <Text label={f.label} value={s(value)} max={f.max} hint={f.hint} placeholder={f.placeholder} onChange={onChange} />
    case "textarea":
      return <Area label={f.label} value={s(value)} max={f.max} hint={f.hint} rows={4} onChange={onChange} />
    case "toggle":
      return <Check label={f.label} hint={f.hint} checked={value === true} onChange={onChange} />
    case "select":
      return <Select label={f.label} value={s(value) || f.options[0][0]} options={f.options} onChange={onChange} />
    case "media":
      return <MediaField label={f.label} value={(value as Media | null) ?? null} kinds={f.kinds} onChange={onChange} />
    case "list": {
      const items = (Array.isArray(value) ? value : []) as (Data & { id: string })[]
      return (
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-ink-700">{f.label}</span>
          <ListEditor<Data & { id: string }>
            items={items}
            max={f.max}
            onChange={onChange}
            create={() => ({ id: blockUid("i"), ...Object.fromEntries(f.fields.map((x) => [x.key, x.kind === "toggle" ? false : x.kind === "media" ? null : x.kind === "select" ? x.options[0][0] : ""])) })}
            summary={(item) => s(item[f.summary]) || f.itemLabel}
            addLabel={`Add ${f.itemLabel.toLowerCase()}`}
            fields={(item, update) => (
              <SchemaForm fields={f.fields} data={item} onChange={(patch) => update(patch as Partial<Data & { id: string }>)} />
            )}
          />
        </div>
      )
    }
    case "elements":
      return blockId ? <ColumnsSummary blockId={blockId} columns={value} /> : null
  }
}

/** Overview of a Columns block: what's in each column, and quick "add element". */
function ColumnsSummary({ blockId, columns }: { blockId: string; columns: unknown }) {
  const select = useEditor((st) => st.select)
  const addToColumn = useAddElement()
  const cols = sanitizeColumns(columns)
  return (
    <div className="space-y-3">
      <p className="text-[11px] leading-relaxed text-ink-soft">Drag elements from the Elements tab into a column, or add them here. Click an element on the canvas to style it.</p>
      {cols.map((col, i) => (
        <div key={i} className="rounded-lg border bg-ink-25 p-2.5">
          <p className="mb-2 text-[11px] font-bold tracking-wide text-ink-500 uppercase">Column {i + 1}</p>
          <ul className="space-y-1">
            {col.map((el) => (
              <li key={el.id}>
                <button type="button" onClick={() => select({ kind: "element", blockId, elementId: el.id })} className="w-full truncate rounded-md bg-card px-2.5 py-1.5 text-left text-xs font-medium ring-1 ring-border hover:ring-sky-400">
                  {elementLabels[el.kind]}{el.text ? `: ${el.text}` : ""}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap gap-1">
            {ELEMENT_KINDS.map((k) => (
              <button key={k} type="button" onClick={() => addToColumn(blockId, i, k)} className={cn("inline-flex items-center gap-1 rounded-full border bg-card px-2 py-0.5 text-[11px] font-medium hover:border-sky-400")}>
                <Plus className="size-3" aria-hidden /> {elementLabels[k]}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}


export function useAddElement() {
  const change = useEditor((st) => st.change)
  const select = useEditor((st) => st.select)
  return (blockId: string, column: number, kind: ElementKind) => {
    let id = ""
    change((d) => {
      const r = addElement(d, blockId, column, kind)
      id = r.id
      return r.doc
    })
    if (id) select({ kind: "element", blockId, elementId: id })
  }
}
