import { defineConfig } from "fumadocs-mdx/config"

import { PUBLIC_URL, SITE_URL } from "./lib/site"

export default defineConfig({
  mdxOptions: {
    remarkPlugins: (plugins) => [...plugins, pointAtThisSite],
    rehypeCodeOptions: {
      themes: undefined,
      addLanguageClass: true,
      // Code wears the theme of the page, through the same variables.
      theme: {
        name: "tokens",
        appearance: "light",
        cssVariables: { prefix: "--" },
        style: {
          foreground: "card-foreground",
          syntax: {
            comment: { color: "muted-foreground" },
            punctuation: { color: "muted-foreground" },
            operator: { color: "muted-foreground" },
            string: { color: "primary-text" },
            constant: { color: "info-text" },
            boolean: { color: "info-text" },
            number: { color: "info-text" },
            keyword: { color: "info-text" },
            tag: { color: "info-text" },
          },
        },
      },
    },
  },
})

interface Node {
  value?: string
  url?: string
  children?: Node[]
}

/** The texts are written with our public address. A copy of the site shows its own. */
function pointAtThisSite() {
  return function visit(node: Node) {
    if (node.value) node.value = node.value.replaceAll(PUBLIC_URL, SITE_URL)
    if (node.url) node.url = node.url.replaceAll(PUBLIC_URL, SITE_URL)
    node.children?.forEach(visit)
  }
}
