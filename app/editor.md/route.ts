import { publicGet } from "@/lib/api"
import { installCommand } from "@/lib/commands"
import { markdown } from "@/lib/markdown"
import { SITE_URL } from "@/lib/site"

const guide = `# designrift editor

[Open the editor](${SITE_URL}/editor) to turn a brand color into a light and dark theme. The editor previews the colors. For automated work, fetch the same values from the API.

## Choose a starting point

- [Start with #635bff](${SITE_URL}/editor?color=635bff). Replace the six hex digits to use another brand color.
- [Browse presets](${SITE_URL}/editor#presets) or [choose a color scheme](${SITE_URL}/themes.md).
- Adjust the background tint, corner radius and secondary color. Compare light and dark side by side. Use “Keep my exact color” to preserve the accent and adapt its text.

## Preview

Try [apps](${SITE_URL}/editor#dashboard), [graphics](${SITE_URL}/editor#graphics), [video](${SITE_URL}/editor#video) or [games](${SITE_URL}/editor#game). The same token names drive every preview.

## Use these colors

Press “Use these colors” for the current selection. For the example above:

- Apps: [download CSS](${SITE_URL}/api/theme.css?color=635bff) or install into an existing shadcn/ui project with \`${installCommand("color=635bff")}\`.
- Graphics: export a .gpl palette for drawing programs.
- Film: export a .cube LUT for footage.
- Games: [fetch JSON with hex colors](${SITE_URL}/api/theme?color=635bff&format=hex) for lights, materials and interface elements.

[API reference](${SITE_URL}/docs/api.md) · [Token roles](${SITE_URL}/docs/tokens.md) · [Graphics, film and games](${SITE_URL}/docs/graphics.md)
`

export const GET = publicGet([], async () => markdown("/editor", guide))
