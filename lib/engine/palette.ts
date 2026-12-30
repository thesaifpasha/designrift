import type { Theme } from "./theme"

const channels = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))

/**
 * A palette for Aseprite, Krita, GIMP and Inkscape. Every swatch carries the name
 * of its token. The scales come first, one of their 12 steps per column.
 */
export function toGpl(theme: Theme): string {
  const swatches = (["light", "dark"] as const).flatMap((mode) => {
    const { scales, tokens } = theme[mode]
    const steps = Object.entries(scales).flatMap(([name, scale]) =>
      (scale as string[]).map((hex, i) => [`${name}-${i + 1}`, hex])
    )
    return [...steps, ...Object.entries(tokens)].map(([name, hex]) => {
      const values = channels(hex).map((value) => String(value).padStart(3))
      return `${values.join(" ")}\t${mode} ${name}`
    })
  })
  const head = ["GIMP Palette", "Name: designrift", "Columns: 12", "#"]
  return `${[...head, ...swatches].join("\n")}\n`
}

/** Points along each side of the LUT. Enough, because only brightness counts. */
const SIZE = 17

/**
 * A LUT that grades footage: the brightness of a pixel picks a step of the dark
 * scale, from primary-1 for the shadows to primary-12 for the lights.
 */
export function toCube(theme: Theme): string {
  const steps = theme.dark.scales.primary.map(channels)
  const points = Array.from({ length: SIZE }, (_, i) => i / (SIZE - 1))
  // The format wants red to change fastest.
  const rows = points.flatMap((blue) =>
    points.flatMap((green) =>
      points.map((red) => {
        const light = 0.2126 * red + 0.7152 * green + 0.0722 * blue
        const at = light * (steps.length - 1)
        const low = Math.min(Math.floor(at), steps.length - 2)
        return steps[low]
          .map((from, i) => from + (steps[low + 1][i] - from) * (at - low))
          .map((value) => (value / 255).toFixed(5))
          .join(" ")
      })
    )
  )
  const head = ['TITLE "designrift"', `LUT_3D_SIZE ${SIZE}`]
  return `${[...head, ...rows].join("\n")}\n`
}
