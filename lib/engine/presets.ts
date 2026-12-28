import { parseColor, toOklch } from "./color"
import { LIBRARY } from "./preset-library"
import type { ThemeSpec } from "./spec"

export interface Preset {
  slug: string
  name: string
  /** One line on how it feels, for people and agents choosing by description. */
  description: string
  /** Moods, places, industries and color words it should be found by. */
  tags: string[]
  spec: ThemeSpec
}

export const PRESETS: Preset[] = LIBRARY.map(
  ([slug, name, description, tags, spec]) => ({
    slug,
    name,
    description,
    tags: tags.split(" "),
    spec,
  })
)

export function findPreset(slug: string): Preset | undefined {
  return PRESETS.find((preset) => preset.slug === slug)
}

/** Library entries whose brand color is nearest to this one, closest first. */
export function closestPresets(color: string, limit: number): Preset[] {
  const target = toLab(parseColor(color) ?? color)
  return PRESETS.map((preset) => {
    const [l, a, b] = toLab(preset.spec.color)
    const distance = Math.hypot(l - target[0], a - target[1], b - target[2])
    return { preset, distance }
  })
    .sort((x, y) => x.distance - y.distance)
    .slice(0, limit)
    .map(({ preset }) => preset)
}

const TAGS = new Set(PRESETS.flatMap(({ tags }) => tags))

/**
 * Plain word matching, best match first. An empty result means the library has
 * nothing close and the caller should pick its own color.
 */
export function searchPresets(query: string, limit: number): Preset[] {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    // Short words are noise ("of", "it") unless one is a tag, such as "ai".
    .filter((word) => word.length > 2 || TAGS.has(word))
  return PRESETS.map((preset) => {
    const name = preset.name.toLowerCase().split(/[^a-z]+/)
    const text = preset.description.toLowerCase().split(/[^a-z]+/)
    const score = words.reduce((total, word) => {
      if (name.some((other) => sameWord(word, other))) return total + 3
      if (preset.tags.some((other) => sameWord(word, other))) return total + 2
      return text.some((other) => sameWord(word, other)) ? total + 1 : total
    }, 0)
    return { preset, score }
  })
    .filter(({ score }) => score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map(({ preset }) => preset)
}

/** Treats "gold" and "golden", or "cozy" and "cozier", as the same word. */
function sameWord(a: string, b: string): boolean {
  if (a === b) return true
  const [short, long] = a.length < b.length ? [a, b] : [b, a]
  return short.length >= 4 && long.startsWith(short.replace(/y$/, ""))
}

function toLab(hex: string): [l: number, a: number, b: number] {
  const { l, c, h } = toOklch(hex)
  const angle = (h * Math.PI) / 180
  return [l, c * Math.cos(angle), c * Math.sin(angle)]
}
