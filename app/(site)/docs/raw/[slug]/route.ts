import { cacheLife } from "next/cache"

import { PAGES, readRawPage } from "@/components/docs/pages"
import { cacheable } from "@/lib/api"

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
  const text = await read((await params).slug)
  if (!text) return new Response("Not found", { status: 404 })
  return new Response(text, {
    headers: { ...cacheable(), "Content-Type": "text/markdown; charset=utf-8" },
  })
}

async function read(slug: string) {
  "use cache"
  cacheLife("max")
  const page = PAGES.find((page) => slug === (page.slug || "index"))
  return page && readRawPage(page)
}
