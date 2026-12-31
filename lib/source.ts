import { loader, type InferPageType } from "fumadocs-core/source"
import { pageSchema } from "fumadocs-core/source/schema"
import { defineCollections, defineDocs } from "fumadocs-mdx/macro"
import {
  BotIcon,
  BracesIcon,
  ClapperboardIcon,
  ContrastIcon,
  LightbulbIcon,
  PackageIcon,
  PipetteIcon,
  RepeatIcon,
  RocketIcon,
  SwatchBookIcon,
  TagIcon,
} from "lucide-react"
import { createElement } from "react"

const text = pageSchema.shape.description.unwrap()
/** `updated` is the day the words last changed, see lib/seo/dates.ts. */
const datedSchema = pageSchema.extend({ description: text, updated: text })

const docs = defineDocs({
  dir: "content/docs",
  docs: {
    // `search` is the title in search results: what people type to find the page.
    schema: datedSchema.extend({ search: text }),
    postprocess: {
      // The Markdown for agents, without the live demos.
      includeProcessedMarkdown: {
        headingIds: false,
        filterElement: ({ type }) => type !== "mdxJsxFlowElement",
      },
    },
  },
})

/** What a page may name as its icon in the sidebar. */
const ICONS = {
  Bot: BotIcon,
  Braces: BracesIcon,
  Clapperboard: ClapperboardIcon,
  Contrast: ContrastIcon,
  Lightbulb: LightbulbIcon,
  Package: PackageIcon,
  Pipette: PipetteIcon,
  Repeat: RepeatIcon,
  Rocket: RocketIcon,
  SwatchBook: SwatchBookIcon,
  Tag: TagIcon,
}

/** The docs. Every file in content/docs is a page, in the order of meta.json. */
export const source = loader(docs.toFumadocsSource(), {
  baseUrl: "/docs",
  icon: (name) =>
    name && name in ICONS
      ? createElement(ICONS[name as keyof typeof ICONS])
      : undefined,
})

const legalTexts = defineCollections({
  type: "doc",
  dir: "content/legal",
  schema: datedSchema,
  postprocess: { includeProcessedMarkdown: true },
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
