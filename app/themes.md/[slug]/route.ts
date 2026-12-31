import { fail, publicGet } from "@/lib/api"
import { markdown } from "@/lib/markdown"
import { findScheme } from "@/lib/schemes"
import { SITE_URL } from "@/lib/site"
import { schemeMarkdown } from "./content"

export async function GET(
  request: Request,
  { params }: RouteContext<"/themes.md/[slug]">
) {
  return publicGet([], async () => {
    const scheme = findScheme((await params).slug)
    if (!scheme)
      return fail(404, [`Choose a scheme from ${SITE_URL}/themes.md.`])
    return markdown(`/themes/${scheme.slug}`, schemeMarkdown(scheme))
  })(request)
}
