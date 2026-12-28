import { PAGES, findPage, readRawPage } from "@/components/docs/pages"
import { cacheable } from "@/lib/api"

export const dynamic = "force-static"
export const dynamicParams = false

/** The first page has no slug of its own, so here it is called "index". */
export function generateStaticParams() {
  return PAGES.map(({ slug }) => ({ slug: slug || "index" }))
}

/** Docs as plain Markdown. next.config.ts maps /docs/tokens.md to this. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/docs/raw/[slug]">
) {
  const { slug } = await params
  const page = findPage(slug === "index" ? "" : slug)
  if (!page) return new Response("Not found", { status: 404 })
  return new Response(await readRawPage(page), {
    headers: { ...cacheable(), "Content-Type": "text/markdown; charset=utf-8" },
  })
}
