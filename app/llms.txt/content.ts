import { readSource } from "@/components/docs/pages"
import { PRESETS } from "@/lib/engine/presets"

/** The skill and its references as one file, so both always say the same. */
export async function buildLlmsTxt(): Promise<string> {
  const [skill, setup, api, tokens] = await Promise.all([
    readSource("skills/designrift/SKILL.md"),
    readSource("skills/designrift/references/setup.md"),
    readSource("skills/designrift/references/api.md"),
    readSource("skills/designrift/references/tokens.md"),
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
    `# Presets\n\nUse one with \`preset=<name>\` on any theme URL. \`/api/presets\` describes them.\n\n${presets}`,
  ].join("\n\n")
}
