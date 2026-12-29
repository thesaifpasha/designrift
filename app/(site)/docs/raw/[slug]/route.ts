import { PAGES, readRawPage } from "@/components/docs/pages"
import { cacheable } from "@/lib/api"

export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return PAGES.map(({ slug }) => ({ slug: slug || "index" }))
}

/**
 * Docs as plain Markdown. next.config.ts maps /docs/tokens.md to this, and
 * /docs.md to "index", because the first page has no slug.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/docs/raw/[slug]">
) {
  const { slug } = await params
  const page = PAGES.find((page) => slug === (page.slug || "index"))
  if (!page) return new Response("Not found", { status: 404 })
  return new Response(await readRawPage(page), {
    headers: { ...cacheable(), "Content-Type": "text/markdown; charset=utf-8" },
  })
}
