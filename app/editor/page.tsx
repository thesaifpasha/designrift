import type { Metadata } from "next"
import { Suspense } from "react"

import { Editor } from "@/components/editor/editor"
import { describeTheme } from "@/components/editor/theme-facts"
import { PRESET_CARDS } from "@/components/editor/preset-cards"
import { toRuntimeCss } from "@/lib/engine/format"
import { parseSpec } from "@/lib/engine/spec"
import { PRIMARIES } from "@/lib/engine/suggestions"
import { createTheme } from "@/lib/engine/theme"
import { DEFAULT_THEME, THEME_STYLE_ID } from "@/lib/site-theme"

export const metadata: Metadata = {
  title: "Editor",
  description:
    "Shape a light and dark shadcn/ui theme from one color, see it on working apps, and install it with one command.",
}

/** The same for everyone, so it is ready in advance. The theme comes on top. */
export default function EditorPage({ searchParams }: PageProps<"/editor">) {
  return (
    <>
      <Suspense>
        <LinkedColors searchParams={searchParams} />
      </Suspense>
      <Editor
        initialFacts={describeTheme(DEFAULT_THEME)}
        presets={PRESET_CARDS}
        primaries={PRIMARIES}
      />
    </>
  )
}

/**
 * Puts the theme in the address on before the browser paints, and leaves what
 * the controls need to show it for address.tsx. As plain HTML, the script runs
 * on a page load and is ignored on client navigation, where the editor reads the
 * address itself.
 */
async function LinkedColors({
  searchParams,
}: Pick<PageProps<"/editor">, "searchParams">) {
  const { spec } = parseSpec(toQuery(await searchParams))
  const script = [
    spec
      ? `document.getElementById("${THEME_STYLE_ID}").textContent=${JSON.stringify(toRuntimeCss(createTheme(spec)))};window.linkedTheme=${JSON.stringify(describeTheme(spec))}`
      : "delete document.documentElement.dataset.unread",
    "delete document.documentElement.dataset.awaiting",
  ]
  return (
    <div
      hidden
      dangerouslySetInnerHTML={{
        __html: `<script>${script.join(";")}</script>`,
      }}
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
