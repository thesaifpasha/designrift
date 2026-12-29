import defaults from "fumadocs-ui/mdx"
import type { Metadata } from "next"

import { legal } from "@/lib/source"

type Name = "terms" | "policy"

export function legalMetadata(name: Name): Metadata {
  const { title, description } = legal.getPage([name])!.data
  return { title, description, alternates: { canonical: `/${name}` } }
}

/** A text from content/legal. */
export async function LegalPage({ name }: { name: Name }) {
  const { title, load } = legal.getPage([name])!.data
  const { body: Text } = await load()
  return (
    <article className="mx-auto w-full max-w-176 px-5 pt-12 pb-20 sm:px-8 lg:pt-20">
      <h1 className="mb-8 headline text-3xl sm:text-4xl">{title}</h1>
      <div className="typeset">
        <Text components={defaults} />
      </div>
    </article>
  )
}
