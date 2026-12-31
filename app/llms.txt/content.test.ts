import { readdirSync } from "node:fs"
import { describe, expect, it } from "vitest"

import { THEME_PARAMS } from "@/lib/api"
import { parseSpec } from "@/lib/engine/spec"
import { EXTRA_TOKENS, SHADCN_TOKENS } from "@/lib/engine/tokens"
import { PRESETS } from "@/lib/engine/presets"
import { SWITCHER_PARAMS, readSwitcherThemes } from "@/lib/registry/switcher"

import { buildFullText, readSource } from "./content"

/** Everything the docs show. Three pages include files of the skill. */
const DOCS = ["content/docs", "skills/designrift/references"].flatMap(
  (folder) =>
    readdirSync(folder)
      .filter((file) => /\.mdx?$/.test(file))
      .map((file) => `${folder}/${file}`)
)

const THEME_URL =
  /https:\/\/[^/\s]+\/(?:api\/theme(?:\.css)?|r\/theme\.json|init|editor)\?([^\s"`]+)/g

describe("translations of the README", () => {
  const folder = ".github/readme"
  const translations = readdirSync(folder).filter((file) =>
    file.endsWith(".md")
  )
  /** Up to where contributors read on, which stays in English. */
  const codeOf = (text: string) =>
    [
      ...text.split("## Run it yourself")[0].matchAll(/```bash\n([^`]*)```/g),
    ].map(([, code]) => code)

  it.each(translations)("%s shows the same commands", async (file) => {
    const [original, translation] = await Promise.all(
      ["README.md", `${folder}/${file}`].map(readSource)
    )
    expect(codeOf(translation)).toEqual(codeOf(original))
    expect(original).toContain(`${folder}/${file}`)
  })
})

describe("texts for agents", () => {
  // Fumadocs expands these same references in the four Markdown pages.
  const full = Promise.all(
    ["setup", "api", "tokens", "graphics"].map(
      async (name) =>
        [
          `/docs/${name}`,
          await readSource(`skills/designrift/references/${name}.md`),
        ] as const
    )
  ).then((entries) => buildFullText(new Map(entries)))

  it("keeps the full text stable when page discovery order changes", async () => {
    const pages = new Map([
      ["/editor", "# Editor"],
      ["/", "# Home"],
    ])
    const text = await buildFullText(pages)
    expect(text).toEqual(await buildFullText(new Map([...pages].reverse())))
    expect(text).toMatch(/# Home[\s\S]*# Editor/)
  })

  it("documents every parameter, token and preset", async () => {
    const text = await full
    const presets = text.trim().split("\n").at(-1)!
    const missing = [
      ...[...THEME_PARAMS, ...SWITCHER_PARAMS].filter(
        (name) => !text.includes(`| \`${name}\``)
      ),
      ...[...SHADCN_TOKENS, ...EXTRA_TOKENS].filter(
        (name) => !text.includes(`| \`${name}\``)
      ),
      ...PRESETS.map(({ slug }) => slug).filter(
        (slug) => !presets.split(", ").includes(slug)
      ),
    ]
    expect(missing).toEqual([])
  })

  it("leaves out what only makes sense inside the skill folder", async () => {
    const text = await full
    expect(text).toMatch(/^# designrift\n/)
    expect(text).not.toContain("references/")
  })

  it("only shows parameters the API accepts", async () => {
    const files = [...DOCS, "skills/designrift/SKILL.md", "README.md"]
    const text = (await Promise.all(files.map(readSource))).join("\n")
    const examples = [
      ...[...text.matchAll(THEME_URL)].map(([, query]) => query),
      // The worked examples in the skill are bare queries.
      ...[...text.matchAll(/`((?:color|preset)=\w[^`]*)`/g)].map(
        ([, query]) => query
      ),
    ]
    expect(examples.length).toBeGreaterThan(10)
    for (const query of examples) {
      const params = new URLSearchParams(query)
      const unknown = [...params.keys()].filter(
        (name) => !THEME_PARAMS.includes(name)
      )
      expect({ query, unknown, issues: parseSpec(params).issues }).toEqual({
        query,
        unknown: [],
        issues: undefined,
      })
    }
  })

  it("only links presets that exist", async () => {
    const files = [...DOCS, "README.md"]
    const text = (await Promise.all(files.map(readSource)))
      .concat(await full)
      .join("\n")
    const names = [...text.matchAll(/\/r\/([\w-]+)\.json/g)].map(
      ([, name]) => name
    )
    const known = [
      ...["theme", "registry", "switcher"],
      ...PRESETS.map(({ slug }) => slug),
    ]
    expect(names).toContain("linear")
    expect(names.filter((name) => !known.includes(name))).toEqual([])
  })

  it("only shows theme switchers the registry accepts", async () => {
    const text = (await Promise.all(DOCS.map(readSource)))
      .concat(await full)
      .join("\n")
    const queries = [...text.matchAll(/r\/switcher\.json\?([^\s"`]+)/g)]
    expect(queries.length).toBeGreaterThan(2)
    for (const [, query] of queries) {
      const params = new URLSearchParams(query)
      expect(SWITCHER_PARAMS).toEqual(
        expect.arrayContaining([...params.keys()])
      )
      expect(readSwitcherThemes(params)).toBeInstanceOf(Array)
    }
  })
})
