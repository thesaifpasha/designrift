import type { Metadata } from "next"

import { Editor } from "@/components/editor/editor"
import { describeTheme } from "@/components/editor/theme-facts"
import { PRESET_CARDS } from "@/components/editor/preset-cards"
import { toRuntimeCss } from "@/lib/engine/format"
import { parseSpec, type ThemeSpec } from "@/lib/engine/spec"
import { PRIMARIES } from "@/lib/engine/suggestions"
import { createTheme } from "@/lib/engine/theme"
import { DEFAULT_THEME, THEME_STYLE_ID } from "@/lib/site-theme"

export const metadata: Metadata = {
  title: "Editor",
  description:
    "Shape a light and dark shadcn/ui theme from one color, see it on working apps, and install it with one command.",
}

export default async function EditorPage({
  searchParams,
}: PageProps<"/editor">) {
  const query = toQuery(await searchParams)
  // A link that doesn't hold a theme opens the one the visitor already wears.
  const { spec } = parseSpec(query)

  return (
    <>
      {spec && <FirstPaint spec={spec} />}
      <Editor
        key={query.toString()}
        shared={spec}
        query={query.toString()}
        initialFacts={describeTheme(spec ?? DEFAULT_THEME)}
        presets={PRESET_CARDS}
        primaries={PRIMARIES}
      />
    </>
  )
}

/**
 * Puts a linked theme on before the browser paints, so it never flashes the
 * visitor's own. As plain HTML, the script runs on a page load and is ignored
 * on client navigation, where the editor applies the theme itself.
 */
function FirstPaint({ spec }: { spec: ThemeSpec }) {
  const css = JSON.stringify(toRuntimeCss(createTheme(spec)))
  const script = `document.getElementById("${THEME_STYLE_ID}").textContent=${css}`
  return (
    <div
      hidden
      dangerouslySetInnerHTML={{ __html: `<script>${script}</script>` }}
    />
  )
}

function toQuery(params: Record<string, string | string[] | undefined>) {
  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(params)) {
    for (const entry of [value ?? []].flat()) query.append(name, entry)
  }
  return query
}
