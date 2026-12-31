import Negotiator from "negotiator"
import { NextResponse, type NextRequest } from "next/server"

export function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD") return
  const accept = request.headers.get("accept") ?? ""
  if (!/(?:^|,)\s*text\/markdown\s*(?:;|,|$)/i.test(accept)) return
  const preferred = new Negotiator({ headers: { accept } }).mediaType([
    "text/html",
    "text/markdown",
  ])
  if (preferred !== "text/markdown") return

  // Mirrors describe the canonical page, not a visitor's editor settings.
  const url = request.nextUrl.clone()
  url.search = ""
  url.pathname = url.pathname === "/" ? "/index.md" : `${url.pathname}.md`
  // Next preserves the original query across internal rewrites. Redirect only
  // these requests so the public mirror still rejects unknown parameters.
  if (request.nextUrl.search) {
    return NextResponse.redirect(url, {
      headers: { Vary: "Accept", "Cache-Control": "private, no-store" },
    })
  }
  // Keep both the browser and CDN from reusing Markdown as an HTML navigation.
  return NextResponse.rewrite(url, {
    headers: { Vary: "Accept", "CDN-Cache-Control": "no-store" },
  })
}

export const config = {
  matcher: [
    {
      source: "/(about|editor|themes|themes/[\\w-]+|docs|docs/[\\w-]+)?",
      has: [
        {
          type: "header",
          key: "accept",
          value: ".*[Mm][Aa][Rr][Kk][Dd][Oo][Ww][Nn].*",
        },
      ],
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
      ],
    },
  ],
}
