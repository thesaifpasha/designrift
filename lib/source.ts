import { loader, type InferPageType } from "fumadocs-core/source"
import { pageSchema } from "fumadocs-core/source/schema"
import { defineCollections, defineDocs } from "fumadocs-mdx/macro"

const docs = defineDocs({
  dir: "content/docs",
  docs: {
    postprocess: {
      // The Markdown for agents, without the live demos.
      includeProcessedMarkdown: {
        headingIds: false,
        filterElement: ({ type }) => type !== "mdxJsxFlowElement",
      },
    },
  },
})

/** The docs. Every file in content/docs is a page, in the order of meta.json. */
export const source = loader(docs.toFumadocsSource(), { baseUrl: "/docs" })

const legalTexts = defineCollections({
  type: "doc",
  dir: "content/legal",
  schema: pageSchema,
})

/** The terms and the privacy policy. */
export const legal = loader(legalTexts.toFumadocsSource(), { baseUrl: "/" })

/** A page as plain Markdown, for agents: title included, live demos left out. */
export async function readMarkdown({
  data,
}: InferPageType<typeof source>): Promise<string> {
  const text = await data.getText("processed")
  return `# ${data.title}\n\n${data.description}\n\n${text}\n`
}
