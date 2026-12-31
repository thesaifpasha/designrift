import { story } from "@/app/about.md/content"
import { guide } from "@/app/editor.md/content"
import { overview } from "@/app/index.md/content"
import { directory } from "@/app/themes.md/content"
import { schemeMarkdown } from "@/app/themes.md/[slug]/content"
import { buildFullText } from "@/app/llms.txt/content"
import { findScheme, SCHEMES } from "@/lib/schemes"
import { legal, readMarkdown, source } from "@/lib/source"

/** Read the mirrors' sources in this deployment, never the live site. */
export async function generateLlmsFull() {
  const pages = new Map<string, string>([
    ["/", overview],
    ["/editor", guide],
    ["/about", story],
    ["/themes", directory],
  ])
  for (const { slug } of SCHEMES) {
    pages.set(`/themes/${slug}`, schemeMarkdown(findScheme(slug)!))
  }
  for (const page of source.getPages()) {
    pages.set(page.url, await readMarkdown(page))
  }
  for (const { url, data } of legal.getPages()) {
    pages.set(
      url,
      `# ${data.title}\n\n${data.description}\n\n${await data.getText("processed")}`
    )
  }
  return buildFullText(pages)
}
