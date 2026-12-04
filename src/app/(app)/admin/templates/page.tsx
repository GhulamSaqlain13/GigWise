import type { Metadata } from "next"
import { getSiteSettings } from "@/lib/site/store"
import { TemplatesEditor } from "./templates-editor"

export const metadata: Metadata = { title: "Admin: portfolio templates" }

export default async function AdminTemplatesPage() {
  const { templates } = await getSiteSettings()
  return <TemplatesEditor key={JSON.stringify(templates)} initial={templates} />
}
