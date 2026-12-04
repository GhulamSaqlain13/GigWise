"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { ArrowLeft, ArrowRight, Check, Eye } from "lucide-react"
import { toast } from "sonner"
import { Field, controlClass } from "@/components/app/form-bits"
import { StudioHeader } from "@/components/portfolio/studio-header"
import { TemplateThumb } from "@/components/portfolio/template-gallery"
import { useTemplates } from "@/components/portfolio/templates-context"
import { newPortfolioId, usePortfolios } from "@/components/portfolio/use-portfolios"
import { Button } from "@/components/ui/button"
import { createPortfolio } from "@/lib/portfolio/demo"
import { professionLabels, styleLabels } from "@/lib/portfolio/templates"
import { TEMPLATE_IDS, type DesignStyle, type Profession, type TemplateId } from "@/lib/portfolio/types"
import { cn } from "@/lib/utils"

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name to create your portfolio.").max(90),
  headline: z.string().trim().max(120),
  intro: z.string().trim().max(400),
  email: z.union([z.literal(""), z.email("Enter a valid email.")]),
  location: z.string().trim().max(80),
  profession: z.string(),
  start: z.enum(["samples", "blank"]),
  template: z.enum(TEMPLATE_IDS),
})
type Values = z.infer<typeof schema>

// Three steps, as in the Portfolio Studio ref. Each step validates only its own fields.
const steps = [
  { title: "About you", heading: "Tell us about yourself", hint: "This appears in your site's header and hero. You can change it any time.", fields: ["name", "headline", "intro", "email", "location"] },
  { title: "Your work", heading: "What do you do?", hint: "This only suggests templates. Every template works for every profession.", fields: ["profession", "start"] },
  { title: "Template", heading: "Pick a starting design", hint: "Switch templates later without losing any content.", fields: ["template"] },
] as const

export default function NewPortfolioPage() {
  return (
    <>
      <StudioHeader
        eyebrow="Quick start"
        title="Create your portfolio"
        description="A few details now; everything else in the visual editor."
      />
      <Suspense fallback={null}>
        <Wizard />
      </Suspense>
    </>
  )
}

function Wizard() {
  const router = useRouter()
  const params = useSearchParams()
  const { templates } = useTemplates()
  const { upsert } = usePortfolios()
  const fromQuery = params.get("template")
  const initialTemplate = (templates.find((t) => t.id === fromQuery) ?? templates[0])?.id ?? "devcraft"
  const [step, setStep] = useState(0)
  const [reached, setReached] = useState(0)
  const [style, setStyle] = useState<DesignStyle | null>(null)
  const { register, handleSubmit, trigger, control, setValue, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", headline: "", intro: "", email: "", location: "", profession: "", start: "samples", template: initialTemplate as TemplateId },
  })
  const [selected, profession, start] = useWatch({ control, name: ["template", "profession", "start"] })
  const current = steps[step]
  const last = step === steps.length - 1
  const shown = templates.filter((t) => (!profession || t.professions.includes(profession as Profession)) && (!style || t.styles.includes(style)))
  // Keep the chosen template visible even when filters would hide it.
  const list = shown.some((t) => t.id === selected) ? shown : [...templates.filter((t) => t.id === selected), ...shown]

  async function next() {
    if (!(await trigger([...current.fields]))) return
    const to = step + 1
    setStep(to)
    setReached((r) => Math.max(r, to))
  }

  function onSubmit(v: Values) {
    const portfolio = createPortfolio({
      id: newPortfolioId(),
      now: new Date().toISOString(),
      template: v.template,
      profile: { name: v.name, headline: v.headline, intro: v.intro, email: v.email, location: v.location },
      withSamples: v.start === "samples",
    })
    try {
      upsert(portfolio)
    } catch {
      toast.error("Browser storage is full. Delete an old portfolio or export your data first.")
      return
    }
    toast.success("Portfolio created. Make it yours in the editor.")
    router.push(`/editor/${portfolio.id}`)
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
      <ol aria-label="Steps" className="flex gap-1.5 overflow-x-auto rounded-[20px] border bg-card p-2.5 lg:flex-col lg:p-4">
        {steps.map((s, i) => {
          const done = i < step
          const active = i === step
          return (
            <li key={s.title} className="shrink-0">
              <button
                type="button"
                disabled={i > reached}
                onClick={() => setStep(i)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl p-3 text-left text-[13px] whitespace-nowrap transition-colors disabled:cursor-default",
                  active ? "bg-brand-50 font-extrabold text-foreground" : "font-semibold text-ink-700 enabled:hover:bg-ink-25 disabled:text-ink-soft",
                )}
              >
                <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold", done ? "bg-evergreen text-white" : active ? "bg-pine text-lime" : "border border-ink-300 text-ink-soft")}>
                  {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : i + 1}
                </span>
                {s.title}
              </button>
            </li>
          )
        })}
      </ol>

      {/* Enter on steps 1–2 advances instead of creating the portfolio. */}
      <form onSubmit={last ? handleSubmit(onSubmit) : (e) => { e.preventDefault(); void next() }} noValidate className="min-w-0 rounded-[20px] border bg-card p-5 md:p-7">
        <p className="text-xs font-bold text-ink-soft">Step {step + 1} of {steps.length}</p>
        <h2 className="mt-1 text-[23px] font-extrabold tracking-[-0.02em]">{current.heading}</h2>
        <p className="mt-1 text-[13px] text-ink-soft">{current.hint}</p>

        <div className="mt-6">
          {/* All steps stay mounted so values persist; inactive ones are hidden. */}
          <div className={cn("space-y-4", step !== 0 && "hidden")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Full name" error={errors.name?.message}>
                <input id="name" maxLength={90} autoComplete="name" placeholder="e.g. Alex Morgan" className={controlClass} aria-invalid={!!errors.name} {...register("name")} />
              </Field>
              <Field id="headline" label="Professional headline">
                <input id="headline" maxLength={120} placeholder="e.g. Shopify developer for growing brands" className={controlClass} {...register("headline")} />
              </Field>
            </div>
            <Field id="intro" label="Short introduction" hint="One or two sentences about who you help and how.">
              <textarea id="intro" rows={3} maxLength={400} className={controlClass} {...register("intro")} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="email" label="Contact email" error={errors.email?.message}>
                <input id="email" type="email" autoComplete="email" placeholder="hello@example.com" className={controlClass} aria-invalid={!!errors.email} {...register("email")} />
              </Field>
              <Field id="location" label="Location (optional)">
                <input id="location" maxLength={80} placeholder="e.g. Lahore · works remotely" className={controlClass} {...register("location")} />
              </Field>
            </div>
          </div>

          <div className={cn("space-y-7", step !== 1 && "hidden")}>
            <fieldset>
              <legend className="mb-2.5 text-[13px] font-semibold">Main area of work</legend>
              <div className="flex flex-wrap gap-2">
                {(["", ...Object.keys(professionLabels)] as (Profession | "")[]).map((p) => (
                  <label key={p || "any"} className="cursor-pointer rounded-full border bg-card px-3.5 py-2 text-[13px] font-medium transition-colors has-checked:border-pine has-checked:bg-pine has-checked:text-white has-focus-visible:ring-3 has-focus-visible:ring-ring/40">
                    <input type="radio" value={p} className="sr-only" {...register("profession")} />
                    {p ? professionLabels[p] : "Prefer not to say"}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2.5 text-[13px] font-semibold">Start with</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {([
                  ["samples", "Example content", "Projects, services and FAQs from the template, each marked Sample until you replace it. The fastest way to see the design working."],
                  ["blank", "Empty sections", "Only your own details. Sections appear on your site as you fill them in."],
                ] as const).map(([value, title, body]) => (
                  <label key={value} className={cn("cursor-pointer rounded-2xl border-2 p-4 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/40", start === value ? "border-evergreen bg-brand-50/40" : "border-transparent ring-1 ring-border hover:ring-evergreen/40")}>
                    <input type="radio" value={value} className="sr-only" {...register("start")} />
                    <span className="block text-sm font-bold">{title}</span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-ink-soft">{body}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <fieldset className={cn(step !== 2 && "hidden")}>
            <legend className="sr-only">Template</legend>
            <div className="mb-4 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-semibold tracking-wider text-ink-faint uppercase">Style</span>
              {[null, ...(Object.keys(styleLabels) as DesignStyle[])].map((s) => (
                <button key={s ?? "all"} type="button" aria-pressed={style === s} onClick={() => setStyle(s)} className="rounded-full border bg-card px-3 py-1 text-[12px] font-medium transition-colors aria-pressed:border-pine aria-pressed:bg-pine aria-pressed:text-white">
                  {s ? styleLabels[s] : "Any"}
                </button>
              ))}
              {profession && (
                <button type="button" onClick={() => setValue("profession", "")} className="ml-auto text-[12px] font-semibold text-primary hover:underline">
                  Showing {professionLabels[profession as Profession]} picks · show all
                </button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((t) => {
                const isSelected = selected === t.id
                return (
                  <label key={t.id} className={cn("group cursor-pointer overflow-hidden rounded-2xl border-2 bg-card transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/40", isSelected ? "border-evergreen" : "border-transparent ring-1 ring-border hover:ring-evergreen/40")}>
                    <input type="radio" value={t.id} className="sr-only" {...register("template")} />
                    <TemplateThumb template={t} className="border-b" />
                    <span className="flex items-center justify-between gap-2 px-3 py-2.5">
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-bold">{t.name}</span>
                        <span className="block truncate text-[11px] text-ink-soft">{t.category}</span>
                      </span>
                      <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", isSelected ? "bg-evergreen text-white" : "border border-ink-300")}>
                        {isSelected && <Check className="size-3" strokeWidth={3} aria-hidden />}
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>
            <a href={`/site/demo/${selected}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline">
              <Eye className="size-4" aria-hidden /> Preview the selected template in a new tab
            </a>
          </fieldset>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
          {step > 0 ? (
            <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>
              <ArrowLeft data-icon="inline-start" /> Back
            </Button>
          ) : (
            <span className="text-xs text-ink-soft">Your portfolio is saved in this browser until accounts sync is connected.</span>
          )}
          <Button type="submit" variant="pine">{last ? "Create and customize" : "Continue"} <ArrowRight data-icon="inline-end" /></Button>
        </div>
      </form>
    </div>
  )
}
