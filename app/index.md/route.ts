import { FAQ_FACTS } from "@/components/home/faq"
import { publicGet } from "@/lib/api"
import { installCommand } from "@/lib/commands"
import { markdown } from "@/lib/markdown"
import { PROMPTS } from "@/lib/prompts"
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site"

const overview = `# designrift: The coloring engine for AI agents

${SITE_DESCRIPTION}

## Start with one color

Replace 635bff with a six-digit hex color without the #. No account or API key is required. The same URL always returns the same colors.

- [JSON for graphics, film and games](${SITE_URL}/api/theme?color=635bff&format=hex): use light or dark and map token names to fills, lights and shader inputs.
- [CSS variables](${SITE_URL}/api/theme.css?color=635bff): use the variables in your own stylesheet.
- [Interactive preview](${SITE_URL}/editor?color=635bff): compare both modes or export a palette or a LUT.

The JSON response also includes the shadcn/ui install command, adjustments and contrast results. WCAG AA checks cover the listed text and background pairs, not arbitrary combinations.

## One color, many uses

Each 12-step scale has jobs for surfaces, borders, solid fills and text. Use names like \`primary\` instead of hard-coded colors. The same tokens can color a dashboard, an illustration, a film or the lighting in a game.

- [Video](${SITE_URL}/editor#video)
- [Games](${SITE_URL}/editor#game)
- [Graphics](${SITE_URL}/editor#graphics)
- [Apps](${SITE_URL}/editor#dashboard)

## Give your agent a mood

${PROMPTS.slice(0, 4)
  .map(
    ([prompt, slug]) =>
      `- ${prompt} [Preview ${slug}](${SITE_URL}/editor?preset=${slug})`
  )
  .join("\n")}

To install the designrift preset in an existing shadcn/ui project:

\`\`\`bash
${installCommand("", "designrift")}
\`\`\`

## It started with a JSON file

Saif Pasha used design tokens to rebrand 200 screens in about two hours. [Read how that led to designrift](${SITE_URL}/about.md).

## Guides

- [Editor and exports](${SITE_URL}/editor.md)
- [Color schemes and install commands](${SITE_URL}/themes.md)
- [Choose colors from a brief](${SITE_URL}/docs/agents.md)
- [API parameters and examples](${SITE_URL}/docs/api.md)
- [Token names and roles](${SITE_URL}/docs/tokens.md)
- [Graphics, film and games](${SITE_URL}/docs/graphics.md)
- [Contrast checks](${SITE_URL}/docs/contrast.md)
- [Complete agent guide and presets](${SITE_URL}/llms.txt)

## Questions

${FAQ_FACTS.map(({ question, answer }) => `### ${question}\n\n${answer}`).join("\n\n")}
`

export const GET = publicGet([], async () => markdown("/", overview))
