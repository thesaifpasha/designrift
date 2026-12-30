import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { PRESETS } from "@/lib/engine/presets"
import { PUBLIC_URL, SITE_URL } from "@/lib/site"

/** The skill and its references as one file, so both always say the same. */
export async function buildLlmsTxt(): Promise<string> {
  const [skill, setup, api, tokens, graphics] = await Promise.all([
    readSource("skills/designrift/SKILL.md"),
    readSource("skills/designrift/references/setup.md"),
    readSource("skills/designrift/references/api.md"),
    readSource("skills/designrift/references/tokens.md"),
    readSource("skills/designrift/references/graphics.md"),
  ])
  const presets = PRESETS.map(({ slug }) => slug).join(", ")

  return [
    skill
      .replace(/^---\n[\s\S]*?\n---\n+/, "")
      // Links to files in the skill folder become the sections they turn into.
      .replace(/\[(\w+)\]\(references\/\w+\.md\)/g, '"$1" below')
      .trim(),
    `# Setup\n\n${setup.trim()}`,
    `# API\n\n${api.trim()}`,
    `# Tokens\n\n${tokens.trim()}`,
    `# Graphics\n\n${graphics.trim()}`,
    `# Presets\n\nUse one with \`preset=<name>\` on any theme URL. \`/api/presets\` describes them.\n\n${presets}`,
  ].join("\n\n")
}

/** Reads a text and points its links at this site, wherever it is hosted. */
export async function readSource(file: string): Promise<string> {
  const text = await readFile(
    join(/*turbopackIgnore: true*/ process.cwd(), file),
    "utf8"
  )
  return text.replaceAll(PUBLIC_URL, SITE_URL)
}
