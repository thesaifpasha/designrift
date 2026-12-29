"use client"

import { NextProvider } from "fumadocs-core/framework/next"
import { SearchProvider } from "fumadocs-ui/contexts/search"
import { lazy } from "react"

const SearchDialog = lazy(() => import("./search"))

/** What Fumadocs needs. Light and dark mode is our own, see lib/mode.ts. */
export function DocsProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextProvider>
      <SearchProvider SearchDialog={SearchDialog}>{children}</SearchProvider>
    </NextProvider>
  )
}
