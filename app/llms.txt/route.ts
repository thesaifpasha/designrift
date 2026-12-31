import { agentText } from "@/lib/markdown"
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site"
import { source } from "@/lib/source"

export function GET() {
  const docs = source
    .getPages()
    .map(
      ({ url, data }) =>
        `- [${data.title}](${SITE_URL}${url}.md): ${data.description}`
    )
  return agentText(`# designrift

> ${SITE_DESCRIPTION}

Start with a six-digit hex color without the #. No account or API key is required. Use the token names, not hard-coded colors, so the project can switch modes.

## Start here

- [Overview and FAQ](${SITE_URL}/index.md)
- [Editor and exports](${SITE_URL}/editor.md)
- [Color schemes](${SITE_URL}/themes.md): token tables and install commands
- [About designrift](${SITE_URL}/about.md)
- [Full text](${SITE_URL}/llms-full.txt): all pages, the agent skill and every preset in one file

## Guides

${docs.join("\n")}

## Examples

- [JSON](${SITE_URL}/api/theme?color=635bff&format=hex): light and dark values, contrast and install command
- [CSS](${SITE_URL}/api/theme.css?color=635bff): variables for an existing stylesheet
- [Presets](${SITE_URL}/api/presets): available starting points
`)
}
