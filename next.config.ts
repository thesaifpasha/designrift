import { readdirSync } from "node:fs"

import { createMDX } from "fumadocs-mdx/next"
import type { NextConfig } from "next"

import { SCHEMES } from "./lib/schemes"
import { PUBLIC_URL } from "./lib/site"

const DOCS = readdirSync("content/docs")
  .filter((file) => file.endsWith(".mdx") && file !== "index.mdx")
  .map((file) => file.replace(".mdx", ""))

/**
 * For a page that doesn't exist, Next.js would answer 200 with an empty page that
 * needs JavaScript. Every other address gets our normal 404 page. The list is read
 * once, so `pnpm dev`, which doesn't need this, finds new files at once.
 */
const missing = (folder: string, pages: string[]) => ({
  source: `/${folder}/:slug((?!(?:${pages.join("|")})$).+)`,
  destination: "/not-found",
})
const MISSING_PAGES = [
  missing("docs", DOCS),
  missing(
    "themes",
    SCHEMES.map(({ slug }) => slug)
  ),
]

/**
 * The address before the site had its own domain. Only this exact host moves:
 * previews have longer names and stay where they are.
 */
const OLD_HOST = [{ type: "host" as const, value: "designrift\\.vercel\\.app" }]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pages are ready before anyone asks for them. The few parts that depend on
  // the visitor stream in, and links on screen load their page in advance.
  cacheComponents: true,
  partialPrefetching: true,
  // Read while building, and once a month after that.
  outputFileTracingIncludes: {
    "/llms-full.txt": ["./skills/designrift/SKILL.md"],
    "/og": [
      "./components/graphics/scenes/hangar/*.avif",
      "./fonts/*.ttf",
      // The part of sharp that is not JavaScript. Nothing else would bring it along.
      "./node_modules/.pnpm/@img+sharp-*/**/*",
    ],
  },
  async redirects() {
    // Version 1 had a blog. Its links still exist elsewhere.
    const blog = ["/blog", "/blog/:path*", "/rss"]
    return [
      // The blog comes first, so its old links arrive in one step.
      ...blog.map((source) => ({
        source,
        has: OLD_HOST,
        destination: `${PUBLIC_URL}/`,
        permanent: true,
      })),
      {
        source: "/:path*",
        has: OLD_HOST,
        destination: `${PUBLIC_URL}/:path*`,
        permanent: true,
      },
      ...blog.map((source) => ({ source, destination: "/", permanent: true })),
    ]
  },
  // The headline font never changes under its name, so browsers can keep it.
  async headers() {
    return [
      {
        // Browsers follow a redirect to another site only if it allows them to,
        // and apps may still call the API at the old address.
        source: "/:path*",
        has: OLD_HOST,
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
      {
        // Match the public request before Proxy rewrites. The HTML URL must
        // never get noindex, even when an agent asks it for Markdown.
        source: "/:path*.md",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      ...["/markdown/:slug", "/themes.md/:slug"].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      })),
      ...[
        "/",
        "/about",
        "/editor",
        "/themes",
        "/themes/:slug",
        "/docs",
        "/docs/:slug",
      ].map((source) => ({
        source,
        headers: [{ key: "Vary", value: "Accept" }],
      })),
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
  async rewrites() {
    return [
      // Every docs page is also plain Markdown, for agents: /docs/tokens.md
      { source: "/docs.md", destination: "/markdown/index" },
      { source: "/docs/:slug([\\w-]+).md", destination: "/markdown/:slug" },
      { source: "/themes/:slug([\\w-]+).md", destination: "/themes.md/:slug" },
      ...(process.env.NODE_ENV === "production" ? MISSING_PAGES : []),
    ]
  },
}

export default createMDX()(nextConfig)
