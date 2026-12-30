import { legal, source } from "@/lib/source"
import { SCHEMES } from "@/lib/schemes"

/**
 * When the words of a page last changed, as YYYY-MM-DD. The sitemap and the
 * structured data say it to search engines. Never the day of a build: if every page
 * changed on every deploy, nobody would believe it. Change the date with the text.
 * Docs and legal texts carry theirs as `updated` in the frontmatter.
 */
const PAGES: Record<string, string> = {
  "/": "2026-12-30",
  "/editor": "2026-12-30",
  "/themes": "2026-12-30",
  "/story": "2026-12-30",
}

/** The same day for all of them, because they were written together. */
const SCHEMES_UPDATED = "2026-12-30"

export function pageUpdated(path: string): string | undefined {
  if (path in PAGES) return PAGES[path]
  if (SCHEMES.some(({ slug }) => path === `/themes/${slug}`))
    return SCHEMES_UPDATED
  const page = [...source.getPages(), ...legal.getPages()].find(
    ({ url }) => url === path
  )
  return page?.data.updated
}
