import { REPO, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site"

import { pageUpdated } from "./dates"

/**
 * Structured data: the facts of a page for machines, in the words of schema.org.
 * Every page is one graph, and its parts point at each other by @id. Whatever it
 * says has to be visible on the page as well.
 */
type Node = Record<string, unknown>

/** The same id that saifpasha.com gives him, so both sites mean one person. */
const PERSON = { "@id": "https://www.saifpasha.com/#person" }
const WEBSITE = { "@id": `${SITE_URL}/#website` }
const APP = { "@id": `${SITE_URL}/#app` }
const LICENSE = `https://github.com/${REPO}/blob/master/LICENSE`

const SITE_NODES: Node[] = [
  {
    "@type": "Person",
    ...PERSON,
    name: "Saif Pasha",
    url: "https://www.saifpasha.com",
    sameAs: [
      "https://github.com/thesaifpasha",
      "https://www.linkedin.com/in/thesaifpasha",
      "https://x.com/thesaifpasha",
    ],
  },
  {
    "@type": "WebSite",
    ...WEBSITE,
    url: SITE_URL,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    publisher: PERSON,
    about: APP,
  },
  {
    "@type": "WebApplication",
    ...APP,
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    applicationCategory: "DesignApplication",
    operatingSystem: "Any",
    browserRequirements: "A current browser",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [
      "Design tokens for light and dark from one color",
      "shadcn/ui themes with one install command",
      "Palette files for Aseprite, Krita, GIMP and Inkscape",
      "LUTs for DaVinci Resolve, Premiere Pro and OBS",
      "WCAG AA contrast checks for the listed text and background pairs",
      "A skill and an API for coding agents",
    ],
    screenshot: `${SITE_URL}/opengraph-image.jpg`,
    softwareHelp: { "@type": "CreativeWork", url: `${SITE_URL}/docs` },
    license: LICENSE,
    creator: PERSON,
  },
]

/** The source code. Only on the homepage, which links it. */
const CODE: Node = {
  "@type": "SoftwareSourceCode",
  "@id": `${SITE_URL}/#code`,
  name: SITE_NAME,
  codeRepository: `https://github.com/${REPO}`,
  programmingLanguage: "TypeScript",
  license: LICENSE,
  author: PERSON,
  targetProduct: APP,
}

const GAMES: Node[] = [
  {
    name: "Hold the relay",
    description:
      "A shooter in the hangar of a moon base. Every light in the scene is a design token.",
    genre: "Shooter",
  },
  {
    name: "The Winter King",
    description:
      "A star mage fights the skeleton of a mammoth on a frozen pass. Every light in the scene is a design token.",
    genre: "Fantasy",
  },
].map((game) => ({
  "@type": "VideoGame",
  ...game,
  url: `${SITE_URL}/editor#game`,
  gamePlatform: "Web browser",
  playMode: "https://schema.org/SinglePlayer",
  isAccessibleForFree: true,
  author: PERSON,
  isPartOf: APP,
}))

/** A page with its way back home. `crumbs` are the pages between home and this one. */
export function pageSchema({
  type = "WebPage",
  name,
  description,
  path,
  image,
  crumbs = [],
  extra = {},
  nodes = [],
}: {
  type?: string | string[]
  name: string
  description: string
  path: string
  image?: string
  crumbs?: { name: string; path: string }[]
  extra?: Node
  nodes?: Node[]
}) {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`
  const trail = [{ name: "Home", path: "" }, ...crumbs, { name, path }]
  const updated = pageUpdated(path)
  const page = {
    "@type": type,
    "@id": `${url}#page`,
    url,
    name,
    description,
    inLanguage: "en",
    isPartOf: WEBSITE,
    about: APP,
    ...(updated && { dateModified: `${updated}T00:00:00Z` }),
    ...(image && { image: `${SITE_URL}${image}` }),
    ...(path !== "/" && {
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: trail.map((step, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: step.name,
          item: `${SITE_URL}${step.path}`,
        })),
      },
    }),
    ...extra,
  }
  return {
    "@context": "https://schema.org",
    "@graph": [...SITE_NODES, page, ...nodes],
  }
}

/** The homepage answers questions, so it is a page of questions as well. */
export const homeSchema = (questions: { question: string; answer: string }[]) =>
  pageSchema({
    type: ["WebPage", "FAQPage"],
    name: "The coloring engine for AI agents.",
    description: SITE_DESCRIPTION,
    path: "/",
    image: "/opengraph-image.jpg",
    extra: {
      mainEntity: questions.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
    nodes: [CODE],
  })

export const editorSchema = (name: string, description: string) =>
  pageSchema({ name, description, path: "/editor", nodes: GAMES })

/** Where the story about the two hundred screens is told in full. */
export const CASE_STUDY = {
  name: "Chia Cloud Wallet, a self-custody crypto wallet",
  url: "https://www.saifpasha.com/work/chia-cloud-wallet",
}

/** Where designrift comes from, told by the person who made it. */
export const aboutSchema = ({
  description,
  path,
  image,
}: {
  description: string
  path: string
  image: { url: string }
}) =>
  pageSchema({
    description,
    path,
    image: image.url,
    type: ["AboutPage", "Article"],
    name: "About designrift",
    extra: {
      headline: "It started with a JSON file",
      author: PERSON,
      publisher: PERSON,
      citation: { "@type": "CreativeWork", ...CASE_STUDY, author: PERSON },
    },
  })

/** A page of the docs, written for developers. */
export const docsSchema = (doc: {
  name: string
  description: string
  path: string
  image: string
}) =>
  pageSchema({
    ...doc,
    type: ["WebPage", "TechArticle"],
    crumbs: doc.path === "/docs" ? [] : [{ name: "Docs", path: "/docs" }],
    extra: { headline: doc.name, author: PERSON, publisher: PERSON },
  })
