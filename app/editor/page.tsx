import type { Metadata } from "next"
import { Suspense } from "react"

import { Editor } from "@/components/editor/editor"
import { describeTheme } from "@/components/editor/theme-facts"
import { JsonLd } from "@/components/site/json-ld"
import { toRuntimeCss } from "@/lib/engine/format"
import { parseSpec, specToParams } from "@/lib/engine/spec"
import { PRIMARIES } from "@/lib/engine/suggestions"
import { createTheme } from "@/lib/engine/theme"
import { pageMetadata } from "@/lib/seo/metadata"
import { editorSchema } from "@/lib/seo/schema"
import { DEFAULT_THEME, THEME_STYLE_ID } from "@/lib/site-theme"

const TITLE = "shadcn Theme Generator: Light and Dark from One Color"
const DESCRIPTION =
  "Grow one color into a complete shadcn/ui theme, see it on working apps, films and games, and install it with one command. Or take the colors as a palette, a LUT or JSON."

/** A link to a theme brings a picture of that theme, but it is still this page. */
export async function generateMetadata({
  searchParams,
}: PageProps<"/editor">): Promise<Metadata> {
  const { spec } = parseSpec(toQuery(await searchParams))
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/editor",
    markdown: "/editor.md",
    ...(spec && {
      image: {
        url: `/og?${specToParams(spec)}`,
        alt: `A moon hangar lit in a theme grown from ${spec.color}`,
      },
    }),
  })
}

/** The same for everyone, so it is ready in advance. The theme comes on top. */
export default function EditorPage({ searchParams }: PageProps<"/editor">) {
  return (
    <>
      <JsonLd data={editorSchema(TITLE, DESCRIPTION)} />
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
