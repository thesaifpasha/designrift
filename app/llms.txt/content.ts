import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { PRESETS } from "@/lib/engine/presets"
import { PUBLIC_URL, SITE_URL } from "@/lib/site"

/** The docs already include the skill's references. Append only the instructions. */
export async function buildFullText(pages: ReadonlyMap<string, string>) {
  const skill = (await readSource("skills/designrift/SKILL.md"))
    .replace(/^---\n[\s\S]*?\n---\n+# designrift\n+/, "")
    .replaceAll("](references/", `](${SITE_URL}/docs/`)
  const sections = ["# designrift"]
  for (const path of [...pages.keys()].sort()) {
    sections.push(`Source: ${SITE_URL}${path}\n\n${pages.get(path)!.trim()}`)
  }
  sections.push(
    `# Agent skill\n\n${skill.trim()}`,
    `# Presets\n\nUse one with \`preset=<name>\` on any theme URL. \`/api/presets\` describes them.\n\n${PRESETS.map(({ slug }) => slug).join(", ")}`
  )
  return sections.join("\n\n---\n\n").replaceAll("\r\n", "\n") + "\n"
}

/** Reads a text and points its links at this site, wherever it is hosted. */
export async function readSource(file: string): Promise<string> {
  const text = await readFile(
    join(/*turbopackIgnore: true*/ process.cwd(), file),
    "utf8"
  )
  return text.replaceAll("\r\n", "\n").replaceAll(PUBLIC_URL, SITE_URL)
}
