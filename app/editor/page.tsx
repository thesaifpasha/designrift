import type { Metadata } from "next"
import { Suspense } from "react"

import { Editor } from "@/components/editor/editor"
import { describeTheme } from "@/components/editor/theme-facts"
import { toRuntimeCss } from "@/lib/engine/format"
import { parseSpec, specToParams } from "@/lib/engine/spec"
import { PRIMARIES } from "@/lib/engine/suggestions"
import { createTheme } from "@/lib/engine/theme"
import { openGraph } from "@/lib/site"
import { DEFAULT_THEME, THEME_STYLE_ID } from "@/lib/site-theme"

const metadata: Metadata = {
  title: "Editor",
  description:
    "Grow one color into design tokens, see them on working apps, films and games, and take them home as a shadcn/ui theme, a palette, a LUT or JSON.",
}

/** A link to a theme brings a picture of that theme. */
export async function generateMetadata({
  searchParams,
}: PageProps<"/editor">): Promise<Metadata> {
  const { spec } = parseSpec(toQuery(await searchParams))
  if (!spec) return metadata
  return { ...metadata, openGraph: openGraph(`/og?${specToParams(spec)}`) }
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
