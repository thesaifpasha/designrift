import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Every docs page is also plain Markdown, for agents: /docs/tokens.md
  async rewrites() {
    return [
      { source: "/docs.md", destination: "/docs/raw/index" },
      { source: "/docs/:slug([\\w-]+).md", destination: "/docs/raw/:slug" },
    ]
  },
}

export default nextConfig
