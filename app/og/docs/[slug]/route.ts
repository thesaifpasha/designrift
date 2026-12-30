import { cacheable } from "@/lib/api"
import { DEFAULT_THEME } from "@/lib/site-theme"
import { source } from "@/lib/source"

import { shareImage } from "../../image"

export function generateStaticParams() {
  return source.getPages().map(({ slugs: [slug = "index"] }) => ({ slug }))
}

/** Share image for one page of the docs, such as /og/docs/tokens. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/og/docs/[slug]">
) {
  const { slug } = await params
  const page = source.getPage(slug === "index" ? [] : [slug])
  if (!page) return new Response("Not found", { status: 404 })
  const image = await shareImage(DEFAULT_THEME, page.data.title, {
    eyebrow: "Docs",
  })
  return new Response(new Uint8Array(image), {
    headers: { ...cacheable(), "Content-Type": "image/jpeg" },
  })
}
