import { readFile } from "node:fs/promises"
import { join } from "node:path"

// Relative, because next.config.ts reads this file too.
import { PUBLIC_URL, SITE_URL } from "../../lib/site"

export interface DocsPageInfo {
  /** Empty for the first page, which lives at /docs itself. */
  slug: string
  title: string
  description: string
  file: string
}

/**
 * In reading order. Each one has a folder in app/(site)/docs. The setup, API and
 * token pages are the skill's own reference files.
 */
export const PAGES = [
  {
    slug: "",
    title: "Quick start",
    description: "Give a new or existing app its own theme in a minute.",
    file: "content/docs/quick-start.md",
  },
  {
    slug: "setup",
    title: "Other setups",
    description:
      "The theme file, Tailwind v3, no shadcn/ui, no Tailwind, Laravel.",
    file: "skills/designrift/references/setup.md",
  },
  {
    slug: "agents",
    title: "For agents",
    description: "How a coding agent chooses, fetches and installs a theme.",
    file: "content/docs/for-agents.md",
  },
  {
    slug: "api",
    title: "API reference",
    description: "Every endpoint, parameter and error.",
    file: "skills/designrift/references/api.md",
  },
  {
    slug: "tokens",
    title: "Tokens",
    description: "Every color a theme contains and what it is for.",
    file: "skills/designrift/references/tokens.md",
  },
  {
    slug: "contrast",
    title: "States and contrast",
    description: "Hover, pressed, readable text, and what we check for you.",
    file: "content/docs/contrast.md",
  },
  {
    slug: "switching",
    title: "Switching themes",
    description: "Several themes in one app, changed while it runs.",
    file: "content/docs/switching.md",
  },
  {
    slug: "colors",
    title: "How the colors are made",
    description: "From one color to a whole theme, without any AI.",
    file: "content/docs/colors.md",
  },
] as const satisfies DocsPageInfo[]

export type DocsSlug = (typeof PAGES)[number]["slug"]

export function pageHref({ slug }: DocsPageInfo): string {
  return slug ? `/docs/${slug}` : "/docs"
}

/** Reads a text and points its links at this site, wherever it is hosted. */
export async function readSource(file: string): Promise<string> {
  const text = await readFile(
    join(/*turbopackIgnore: true*/ process.cwd(), file),
    "utf8"
  )
  return text.replaceAll(PUBLIC_URL, SITE_URL)
}

/** The page for agents: title included, markers for live demos left out. */
export async function readRawPage(page: DocsPageInfo): Promise<string> {
  const body = await readSource(page.file)
  return `# ${page.title}\n\n${page.description}\n\n${body.replace(/<!--.*?-->\n\n/g, "")}`
}
