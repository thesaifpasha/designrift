"use client"

import { NextProvider } from "fumadocs-core/framework/next"

/** What Fumadocs needs. Light and dark mode is our own, see lib/mode.ts. */
export function DocsProvider({ children }: { children: React.ReactNode }) {
  return <NextProvider>{children}</NextProvider>
}
