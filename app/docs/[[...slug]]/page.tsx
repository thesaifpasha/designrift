import {
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { mdxComponents, withSwatches } from "@/components/docs/mdx"
import { JsonLd } from "@/components/site/json-ld"
import { pageMetadata } from "@/lib/seo/metadata"
import { docsSchema } from "@/lib/seo/schema"
import { REPO } from "@/lib/site"
import { source } from "@/lib/source"

// Every page is complete before anybody asks for it. Links load the next one ahead,
// so opening it needs no placeholder.
export const ensureStatic = "navigation"
export const instant = false

export function generateStaticParams() {
  return source.generateParams()
}

export async function generateMetadata({
  params,
}: PageProps<"/docs/[[...slug]]">): Promise<Metadata> {
  const page = await findPage(params)
  if (!page) return {}
  const { title, description, search } = page.data
  return pageMetadata({
    title: search ?? title,
    description,
    path: page.url,
    image: { url: imageOf(page), alt: `${title}, a page of the docs` },
    markdown: `${page.url}.md`,
  })
}

const imageOf = ({ slugs: [slug = "index"] }: { slugs: string[] }) =>
  `/og/docs/${slug}`

export default async function Page({ params }: PageProps<"/docs/[[...slug]]">) {
  const page = await findPage(params)
  if (!page) notFound()
  const { body: Text, toc } = await page.data.load()

  const { title, description } = page.data
  return (
    <DocsPage toc={toc} className="max-w-3xl">
      <JsonLd
        data={docsSchema({
          name: title,
          description,
          path: page.url,
          image: imageOf(page),
        })}
      />
      <DocsTitle className="headline text-3xl sm:text-4xl">{title}</DocsTitle>
      <DocsDescription className="mb-0 text-pretty">
        {description}
      </DocsDescription>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <MarkdownCopyButton markdownUrl={`${page.url}.md`} />
        <ViewOptionsPopover
          markdownUrl={`${page.url}.md`}
          githubUrl={`https://github.com/${REPO}/blob/master/content/docs/${page.path}`}
        />
      </div>
      <div className="typeset">
        <Text
          components={
            page.url === "/docs/tokens" ? withSwatches : mdxComponents
          }
        />
      </div>
    </DocsPage>
  )
}

/** Also when somebody types the address in capitals. */
async function findPage(params: PageProps<"/docs/[[...slug]]">["params"]) {
  const { slug } = await params
  return source.getPage(slug?.map((name) => name.toLowerCase()))
}
