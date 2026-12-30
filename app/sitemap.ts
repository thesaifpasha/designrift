import type { MetadataRoute } from "next"

import { SCHEMES } from "@/lib/schemes"
import { pageUpdated } from "@/lib/seo/dates"
import { SITE_URL } from "@/lib/site"
import { legal, source } from "@/lib/source"

/** Every page, the day its words last changed, and the picture it shows. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/editor",
    "/themes",
    "/about",
    ...SCHEMES.map(({ slug }) => `/themes/${slug}`),
    ...source.getPages().map(({ url }) => url),
    ...legal.getPages().map(({ url }) => url),
  ]
  return paths.map((path) => {
    const [, scheme] = path.match(/^\/themes\/(.+)$/) ?? []
    return {
      url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
      lastModified: pageUpdated(path),
      ...(scheme && { images: [`${SITE_URL}/og?preset=${scheme}`] }),
    }
  })
}
