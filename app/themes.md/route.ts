import { publicGet } from "@/lib/api"
import { markdown } from "@/lib/markdown"
import { SCHEMES, findScheme } from "@/lib/schemes"
import { SITE_URL } from "@/lib/site"

const directory = `# Your editor’s colors, for your app

${SCHEMES.length} color schemes adapted for shadcn/ui, in light and dark. Each page includes a command, CSS and JSON links, token values and measured text contrast.

${SCHEMES.map(({ slug }) => {
  const { name, description } = findScheme(slug)!
  return `- [${name}](${SITE_URL}/themes/${slug}.md): ${description}`
}).join("\n")}

[Browse all presets](${SITE_URL}/editor#presets) or [search the presets API](${SITE_URL}/api/presets).
`

export const GET = publicGet([], async () => markdown("/themes", directory))
