import type { CSSProperties } from "react"

import type { ThemeSpec } from "@/lib/engine/spec"

/** A few colors of a theme as CSS variables, to draw it next to other themes. */
export type Sample = CSSProperties &
  Record<
    `--sample-${"page" | "text" | "card" | "line" | "button" | "second" | "third"}`,
    string
  >

/** A named color with the page it makes. */
export interface Background {
  name: string
  color: string
  sample: Sample
}

/** A status color and the fill it turns into on buttons and badges. */
export interface StatusColor {
  color: string
  fill: string
}

/** What one status can look like. */
export interface StatusChoice {
  /** The fill in use now. */
  current: string
  /** What the theme makes by itself, with a text color that reads on it. */
  automatic: StatusColor & { ink: string }
  options: (StatusColor & { name: string })[]
}

/** What shuffling can be told to leave alone. */
export type Lockable = "color" | "tint" | "radius"

/** A library entry, ready to draw. */
export interface PresetCard {
  slug: string
  name: string
  description: string
  /** Lowercase words the search field looks through. */
  keywords: string
  spec: ThemeSpec
  sample: Sample
}
