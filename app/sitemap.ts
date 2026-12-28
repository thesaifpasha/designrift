import type { MetadataRoute } from "next"

import { PAGES, pageHref } from "@/components/docs/pages"
import { SITE_URL } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/editor", ...PAGES.map(pageHref), "/terms", "/policy"]
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }))
}
