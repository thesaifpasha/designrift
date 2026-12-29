import type { MetadataRoute } from "next"

import { SITE_URL } from "@/lib/site"
import { source } from "@/lib/source"

export default function sitemap(): MetadataRoute.Sitemap {
  const docs = source.getPages().map(({ url }) => url)
  const paths = ["", "/editor", ...docs, "/terms", "/policy"]
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }))
}
