import { cacheLife } from "next/cache"

import { Markdown } from "./markdown"
import { readSource } from "./pages"

/** The terms and the privacy policy: a title and a Markdown file. */
export async function LegalPage({
  title,
  file,
}: {
  title: string
  file: string
}) {
  "use cache"
  cacheLife("max")
  return (
    <article className="mx-auto w-full max-w-176 px-5 pt-12 pb-20 sm:px-8 lg:pt-20">
      <h1 className="mb-8 headline text-3xl sm:text-4xl">{title}</h1>
      <Markdown source={await readSource(file)} />
    </article>
  )
}
