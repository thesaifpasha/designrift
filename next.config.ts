import type { NextConfig } from "next"

import { PAGES, pageHref } from "./components/docs/pages"

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pages are ready before anyone asks for them. The few parts that depend on
  // the visitor stream in, and links on screen load their page in advance.
  cacheComponents: true,
  partialPrefetching: true,
  // The texts are read while building. Once a month they are read again.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*.md", "./skills/**/*.md"],
  },
  // Version 1 had a blog. Its links still exist elsewhere.
  async redirects() {
    return ["/blog", "/blog/:path*", "/rss"].map((source) => ({
      source,
      destination: "/",
      permanent: true,
    }))
  },
  // The headline font never changes under its name, so browsers can keep it.
  async headers() {
    return [
      {
        source: "/fonts/:file",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ]
  },
  // Every docs page is also plain Markdown, for agents: /docs/tokens.md
  async rewrites() {
    return PAGES.map((page) => ({
      source: `${pageHref(page)}.md`,
      destination: `/docs/raw/${page.slug || "index"}`,
    }))
  },
}

export default nextConfig
