/**
 * Port of the generator behind https://www.radix-ui.com/colors/custom
 * Source: https://github.com/radix-ui/website/blob/main/components/generate-radix-colors.tsx
 * Copyright (c) 2024 WorkOS, MIT License. See THIRD_PARTY_NOTICES.md.
 *
 * Only the parts designrift needs are kept (opaque sRGB scales). The math is
 * unchanged and radix.test.ts compares it with output from the original.
 *
 * colorjs.io is pinned to the version Radix uses. From 0.6 on, an input that
 * equals an existing Radix step (#8d8d8d, for example) produces NaN.
 */
import BezierEasing from "bezier-easing"
import Color from "colorjs.io"

import palettes from "./radix-palettes.json"

export type Appearance = "light" | "dark"

/** Twelve hex colors: 1-2 backgrounds, 3-5 surfaces, 6-8 borders, 9-10 solids, 11-12 text. */
export type Scale = string[]

export interface RadixScales {
  accent: Scale
  gray: Scale
}

type EasingCurve = [number, number, number, number]

const GRAY_NAMES = ["gray", "mauve", "slate", "sage", "olive", "sand"]

const COLOR_NAMES = [
  ...GRAY_NAMES,
  ...["tomato", "red", "ruby", "crimson", "pink", "plum", "purple", "violet"],
  ...["iris", "indigo", "blue", "cyan", "teal", "jade", "green", "grass"],
  ...["brown", "orange", "sky", "mint", "lime", "yellow", "amber"],
]

const DARK_EASING: EasingCurve = [1, 0, 1, 0]
const LIGHT_EASING: EasingCurve = [0, 2, 0, 2]

type Scales = Record<string, Color[]>

/** The twelve steps of a palette, which come as one row of P3 numbers. */
function loadScale(name: string): Color[] {
  const numbers = (palettes as Record<string, number[]>)[name]
  return Array.from({ length: 12 }, (_, step) => {
    const [r, g, b] = numbers.slice(step * 3)
    return new Color("p3", [r, g, b]).to("oklch")
  })
}

function loadScales(suffix: string): { all: Scales; gray: Scales } {
  const all: Scales = {}
  for (const name of COLOR_NAMES) all[name] = loadScale(name + suffix)
  return {
    all,
    gray: Object.fromEntries(GRAY_NAMES.map((name) => [name, all[name]])),
  }
}

const SCALES = { light: loadScales(""), dark: loadScales("Dark") }

/** `#abc` and out-of-range values become plain `#rrggbb`. */
export function toHex(color: Color): string {
  const hex = color.to("srgb").toString({ format: "hex" })
  if (hex.length === 7) return hex
  const [, r, g, b] = hex
  return `#${r}${r}${g}${g}${b}${b}`
}

export function generateRadixScales(input: {
  appearance: Appearance
  accent: string
  gray: string
  background: string
}): RadixScales {
  const scales = SCALES[input.appearance]
  const background = new Color(input.background).to("oklch")
  const accentSource = new Color(input.accent).to("oklch")

  const gray = scaleFromColor(
    new Color(input.gray).to("oklch"),
    scales.gray,
    background
  )
  let accent = scaleFromColor(accentSource, scales.all, background)

  // Pure white and black carry no hue, so they borrow the gray scale's tint.
  const accentHex = toHex(accentSource)
  if (accentHex === "#000000" || accentHex === "#ffffff") {
    accent = gray.map((color) => color.clone())
  }

  // An accent this close to the page background would disappear on it.
  const visible = accentSource.deltaEOK(accent[0]) * 100 >= 25
  accent[8] = visible ? accentSource : accent[8]
  accent[9] = hoverColor(accent[8], accent)

  // Text steps never get more saturated than the solid ones.
  const maxChroma = Math.max(accent[8].coords[1], accent[7].coords[1])
  accent[10].coords[1] = Math.min(maxChroma, accent[10].coords[1])
  accent[11].coords[1] = Math.min(maxChroma, accent[11].coords[1])

  return { accent: accent.map(toHex), gray: gray.map(toHex) }
}

/** The next shade for a solid color under the pointer, donated hue and chroma from its scale. */
export function hoverColor(source: Color, scale: Color[]): Color {
  const [l, c, h] = source.coords
  const lightness = l > 0.4 ? l - 0.03 / (l + 0.1) : l + 0.03 / (l + 0.1)
  const chroma = l > 0.4 && !isNaN(h) ? c * 0.93 : c
  const hover = new Color("oklch", [lightness, chroma, h])

  let closest = hover
  let minDistance = Infinity
  for (const color of scale) {
    const distance = hover.deltaEOK(color)
    if (distance < minDistance) {
      minDistance = distance
      closest = color
    }
  }

  hover.coords[1] = closest.coords[1]
  hover.coords[2] = closest.coords[2]
  return hover
}

function scaleFromColor(
  source: Color,
  scales: Scales,
  background: Color
): Color[] {
  // The nearest step of every scale, closest scale first.
  const closest = Object.entries(scales)
    .map(([name, scale]) => {
      const steps = scale.map((color) => ({
        name,
        color,
        distance: source.deltaEOK(color),
      }))
      return steps.reduce((a, b) => (b.distance < a.distance ? b : a))
    })
    .sort((a, b) => a.distance - b.distance)

  // The grays sit so close together that a second gray says nothing about the
  // source, so skip ahead to the nearest real color.
  const allGrays = closest.every(({ name }) => GRAY_NAMES.includes(name))
  if (!allGrays && GRAY_NAMES.includes(closest[0].name)) {
    while (GRAY_NAMES.includes(closest[1].name)) closest.splice(1, 1)
  }

  const [colorA, colorB] = closest

  // Source, A and B form a triangle. Where a perpendicular from the source
  // lands on AB says how much of scale B to mix into scale A. An obtuse angle
  // means B lies behind A and adds nothing.
  const a = colorB.distance
  const b = colorA.distance
  const c = colorA.color.deltaEOK(colorB.color)
  const cosA = (b ** 2 + c ** 2 - a ** 2) / (2 * b * c)
  const cosB = (a ** 2 + c ** 2 - b ** 2) / (2 * a * c)
  const tanC1 = cosA / Math.sin(Math.acos(cosA))
  const tanC2 = cosB / Math.sin(Math.acos(cosB))
  const ratio = Math.max(0, tanC1 / tanC2) * 0.5

  const scaleB = scales[colorB.name]
  const scale = scales[colorA.name].map((color, i) =>
    new Color(Color.mix(color, scaleB[i], ratio)).to("oklch")
  )

  // Shift the whole scale to the source's hue and relative chroma.
  const base = scale
    .slice()
    .sort((x, y) => source.deltaEOK(x) - source.deltaEOK(y))[0]
  const chromaRatio = source.coords[1] / base.coords[1]
  for (const color of scale) {
    color.coords[1] = Math.min(
      source.coords[1] * 1.5,
      color.coords[1] * chromaRatio
    )
    color.coords[2] = source.coords[2]
  }

  // Then restart its lightness progression from the page background.
  const lightness = scale.map((color) => color.coords[0])
  const backgroundL = Math.max(0, Math.min(1, background.coords[0]))

  if (lightness[0] > 0.5) {
    // White leads the light scale, so the background can move step 1 too.
    transposeStart(backgroundL, [1, ...lightness], LIGHT_EASING)
      .slice(1)
      .forEach((value, i) => (scale[i].coords[0] = value))
    return scale
  }

  // On a dark background lighter than step 1, ease towards linear.
  const ratioL = backgroundL / lightness[0]
  const maxRatio = 1.5
  const metaRatio = (ratioL - 1) * (maxRatio / (maxRatio - 1))
  const easing = DARK_EASING.map((value) => {
    if (ratioL <= 1) return value
    return ratioL > maxRatio ? 0 : Math.max(0, value * (1 - metaRatio))
  }) as EasingCurve

  transposeStart(background.coords[0], lightness, easing).forEach(
    (value, i) => (scale[i].coords[0] = value)
  )
  return scale
}

/** Moves the first value to `to` and fades that shift out along the curve. */
function transposeStart(to: number, values: number[], curve: EasingCurve) {
  const ease = BezierEasing(...curve)
  const last = values.length - 1
  const shift = values[0] - to
  return values.map((value, i) => value - shift * ease(1 - i / last))
}
