import { installCommand } from "@/lib/commands"
import { specToParams } from "@/lib/engine/spec"
import { checkContrast, createTheme } from "@/lib/engine/theme"
import type { SchemePreset } from "@/lib/schemes"
import { SITE_URL } from "@/lib/site"

export function schemeMarkdown(scheme: SchemePreset) {
  const { slug, name, description, here, story, by, home, spec } = scheme
  const theme = createTheme(spec)
  const { minimum } = checkContrast(theme)
  const query = specToParams(spec).toString()
  const rows = Object.entries(theme.light.tokens).map(
    ([key, light]) =>
      `| ${key} | ${light} | ${theme.dark.tokens[key as keyof typeof theme.dark.tokens]} |`
  )

  return `# ${name} theme for shadcn/ui

${description} ${here}

## Install in a shadcn/ui project

\`\`\`bash
${installCommand(query, slug)}
\`\`\`

[Preview](${SITE_URL}/editor?${query}) · [Play a game](${SITE_URL}/editor?${query}#game) · [CSS](${SITE_URL}/api/theme.css?preset=${slug}) · [JSON and scales](${SITE_URL}/api/theme?preset=${slug}&format=hex&scales=1)

## The colors of ${name}

Minimum contrast across the [checked text pairs](${SITE_URL}/docs/contrast.md): ${minimum.toFixed(2)}:1. WCAG AA requires 4.5:1 for normal text.

| Token | Light | Dark |
| --- | --- | --- |
${rows.join("\n")}

[Token roles](${SITE_URL}/docs/tokens.md)

## Where ${name} comes from

${story} [Original by ${by}](${home}). This is an independent adaptation, not an official port.

[More color schemes](${SITE_URL}/themes.md)
`
}
