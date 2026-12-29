/**
 * Writes the palettes of Radix Colors to lib/engine/radix-palettes.json, three
 * Display P3 numbers per step. The package holds every palette in eight forms,
 * far too much to send to a visitor. Run it after an update of the package:
 *
 *   node scripts/radix-palettes.mjs
 */
import { writeFile } from "node:fs/promises"
import * as radix from "@radix-ui/colors"
import { format } from "prettier"

const palettes = {}
for (const [name, steps] of Object.entries(radix)) {
  if (!name.endsWith("P3")) continue
  palettes[name.slice(0, -2)] = Object.values(steps).flatMap((color) =>
    color
      .match(/^color\(display-p3 (\S+) (\S+) (\S+)\)$/)
      .slice(1)
      .map(Number)
  )
}

await writeFile(
  new URL("../lib/engine/radix-palettes.json", import.meta.url),
  await format(JSON.stringify(palettes), { parser: "json" })
)
