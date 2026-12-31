import { cacheable, publicGet } from "@/lib/api"
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site"

const overview = `# designrift: The coloring engine for AI agents

${SITE_DESCRIPTION}

## Start with one color

Replace 635bff with a six-digit hex color without the #. No account or API key is required. The same URL always returns the same colors.

- [JSON for graphics, film and games](${SITE_URL}/api/theme?color=635bff&format=hex): use light or dark and map token names to fills, lights and shader inputs.
- [CSS variables](${SITE_URL}/api/theme.css?color=635bff): use the variables in your own stylesheet.
- [Interactive preview](${SITE_URL}/editor?color=635bff): compare both modes or export a palette or a LUT.

The JSON response also includes the shadcn/ui install command, adjustments and contrast results. WCAG AA checks cover the listed text and background pairs, not arbitrary combinations.

## Guides

- [Choose colors from a brief](${SITE_URL}/docs/agents.md)
- [API parameters and examples](${SITE_URL}/docs/api.md)
- [Token names and roles](${SITE_URL}/docs/tokens.md)
- [Graphics, film and games](${SITE_URL}/docs/graphics.md)
- [Contrast checks](${SITE_URL}/docs/contrast.md)
- [Complete agent guide and presets](${SITE_URL}/llms.txt)
`

export const GET = publicGet(
  [],
  async () =>
    new Response(overview, {
      headers: {
        ...cacheable(),
        "Content-Type": "text/markdown; charset=utf-8",
        "X-Robots-Tag": "noindex",
        Link: `<${SITE_URL}/>; rel="canonical"`,
      },
    })
)
