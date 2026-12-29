import { existsSync } from "node:fs"
import { expect, it } from "vitest"

import { PAGES, pageHref } from "./pages"

it("has a route for every page in the navigation", () => {
  const missing = PAGES.map(pageHref).filter(
    (href) => !existsSync(`app/(site)${href}/page.tsx`)
  )
  expect(missing).toEqual([])
})
