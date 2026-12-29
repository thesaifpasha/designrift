import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import type { Metadata } from "next"
import { cacheLife } from "next/cache"
import Link from "next/link"

import { CopyButton } from "@/components/copy-button"
import { Button } from "@/components/ui/button"

import { Markdown, headingsOf } from "./markdown"
import {
  PAGES,
  pageHref,
  readRawPage,
  readSource,
  type DocsSlug,
} from "./pages"

export function docsMetadata(slug: DocsSlug): Metadata {
  const page = PAGES[indexOf(slug)]
  const href = pageHref(page)
  return {
    title: slug ? page.title : "Docs",
    description: page.description,
    alternates: {
      canonical: href,
      types: { "text/markdown": `${href}.md` },
    },
  }
}

export async function DocsPage({ slug }: { slug: DocsSlug }) {
  "use cache"
  cacheLife("max")
  const index = indexOf(slug)
  const page = PAGES[index]
  const previous = PAGES[index - 1]
  const next = PAGES[index + 1]
  const [source, raw] = await Promise.all([
    readSource(page.file),
    readRawPage(page),
  ])
  const headings = headingsOf(source)

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,44rem)_12rem] xl:justify-between">
      <article className="max-w-176 min-w-0">
        <header className="mb-10">
          <h1 className="headline text-3xl sm:text-4xl">{page.title}</h1>
          <p className="mt-3 text-lg text-pretty text-muted-foreground">
            {page.description}
          </p>
          <div className="mt-5 flex gap-2">
            <CopyButton value={raw} variant="secondary" size="sm">
              Copy for an agent
            </CopyButton>
            {/* A plain link: this is a text file, not a page. */}
            <Button
              variant="ghost"
              size="sm"
              render={<a href={`${pageHref(page)}.md`} />}
            >
              View as Markdown
            </Button>
          </div>
        </header>

        <Markdown source={source} swatches={slug === "tokens"} />

        <nav
          aria-label="Previous and next page"
          className="mt-16 flex flex-wrap justify-between gap-x-4 gap-y-2 border-t pt-6"
        >
          {previous && (
            <Button
              variant="ghost"
              className="-ml-2.5"
              render={<Link prefetch href={pageHref(previous)} />}
            >
              <ArrowLeftIcon data-icon="inline-start" />
              {previous.title}
            </Button>
          )}
          {next && (
            <Button
              variant="ghost"
              className="-mr-2.5 ml-auto"
              render={<Link prefetch href={pageHref(next)} />}
            >
              {next.title}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          )}
        </nav>
      </article>

      <nav aria-label="On this page" className="max-xl:hidden">
        <div className="sticky top-24">
          <p className="mb-3 text-sm font-medium">On this page</p>
          <ul className="space-y-2.5 text-sm">
            {headings.map(({ id, title }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:text-primary"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  )
}

function indexOf(slug: DocsSlug): number {
  return PAGES.findIndex((page) => page.slug === slug)
}
