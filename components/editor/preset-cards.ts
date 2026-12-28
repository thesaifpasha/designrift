import { createTheme } from "@/lib/engine/theme"
import { PRESETS } from "@/lib/engine/presets"

import { sampleOf } from "./theme-facts"
import type { PresetCard } from "./types"

/** Server only: the library with its real colors, worked out once. */
export const PRESET_CARDS: PresetCard[] = PRESETS.map(
  ({ slug, name, description, tags, spec }) => ({
    slug,
    name,
    description,
    keywords: [name, description, ...tags].join(" ").toLowerCase(),
    spec,
    sample: sampleOf(createTheme(spec)),
  })
)
