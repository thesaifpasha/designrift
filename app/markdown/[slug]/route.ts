import { cacheable } from "@/lib/api"
import { SITE_URL } from "@/lib/site"
import { readMarkdown, source } from "@/lib/source"

export function generateStaticParams() {
  return source.getPages().map(({ slugs: [slug = "index"] }) => ({ slug }))
}

/**
 * Docs as plain Markdown, for agents. next.config.ts maps /docs/tokens.md to
 * /markdown/tokens, and /docs.md to /markdown/index.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/markdown/[slug]">
) {
  const { slug } = await params
  const page = source.getPage(slug === "index" ? [] : [slug])
  if (!page) return new Response("Not found", { status: 404 })
  return new Response(await readMarkdown(page), {
    headers: {
      ...cacheable(),
      "Content-Type": "text/markdown; charset=utf-8",
      // Search engines should list the page itself, not its Markdown.
      "X-Robots-Tag": "noindex",
      Link: `<${SITE_URL}${page.url}>; rel="canonical"`,
    },
  })
}
