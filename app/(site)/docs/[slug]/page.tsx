import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { DocsPage, docsMetadata } from "@/components/docs/page"
import { PAGES, findPage } from "@/components/docs/pages"

export const dynamicParams = false

export function generateStaticParams() {
  return PAGES.filter(({ slug }) => slug).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps<"/docs/[slug]">): Promise<Metadata> {
  const page = findPage((await params).slug)
  return page ? docsMetadata(page) : {}
}

export default async function Page({ params }: PageProps<"/docs/[slug]">) {
  const page = findPage((await params).slug)
  if (!page) notFound()
  return <DocsPage page={page} />
}
