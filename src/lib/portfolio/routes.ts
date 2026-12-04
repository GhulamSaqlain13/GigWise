import type { SiteRoute } from "./types"

// Site URLs: <base>, <base>/work, <base>/work/<slug>, <base>/about, <base>/services, <base>/contact.
// The same scheme serves template demos (/site/demo/<template>), local drafts
// (/site/draft/<id>) and, once hosting is live, published sites (/p/<slug>).

export function routePath(route: SiteRoute, base: string) {
  if (route.page === "home") return base || "/"
  if (route.page === "project") return `${base}/work/${route.slug}`
  return `${base}/${route.page}`
}

/** Parse path segments (["work", "slug"]) into a route; null = not a page. */
export function parseRoute(path: string[] | undefined): SiteRoute | null {
  const [first, second, ...rest] = path ?? []
  if (rest.length) return null
  if (!first) return { page: "home" }
  if (first === "work" && second) return { page: "project", slug: second }
  if (second) return null
  if (first === "work" || first === "about" || first === "services" || first === "contact") return { page: first }
  return null
}
