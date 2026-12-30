import { rgb } from "../gl"
import { accentOf, clamp, popsOf, type Palette } from "../stage"

/** Lightness, and how far the color leans to red and to yellow. */
type Lab = [number, number, number]

const linear = (value: number) =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4

function labOf(hex: string): Lab {
  const [r, g, b] = rgb(hex).map(linear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** The same color in another light: how bright, how vivid, turned by how much. */
function tone([, a, b]: Lab, light: number, vivid = 1, turn = 0): Lab {
  const [cos, sin] = [Math.cos(turn) * vivid, Math.sin(turn) * vivid]
  return [light, a * cos - b * sin, a * sin + b * cos]
}

const between = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

/** The colors of the theme with their parts in the painting. */
function castOf(palette: Palette) {
  const { colors } = palette
  let field = labOf(colors.primary)
  let sky = labOf(colors[accentOf(palette)])
  // A yellow sky over a blue field would be the wrong way round.
  if (sky[0] - field[0] > 0.25) [field, sky] = [sky, field]
  // In a theme with one color, a pale sky leaves the field its strength.
  const likeness =
    (field[1] * sky[1] + field[2] * sky[2]) /
    (Math.hypot(field[1], field[2]) * Math.hypot(sky[1], sky[2]) || 1)
  sky = tone(sky, sky[0], 1 - 0.28 * clamp((likeness - 0.7) * 4))
  // The second shade of the sky moves away from the color of the field.
  const side = Math.sign(sky[1] * field[2] - sky[2] * field[1]) || 1
  return { field, sky, away: -0.45 * side, pops: popsOf(palette).map(labOf) }
}

/**
 * Five colors for each kind of paint: in the furrows, as it is, on the ridges,
 * and the two shades that single strokes lean to.
 */
type Pigment = [low: Lab, middle: Lab, high: Lab, cool: Lab, warm: Lab]

function day(palette: Palette): Pigment[] {
  const { field, sky, away, pops } = castOf(palette)
  const light = between(field[0], 0.56, 0.88)
  return [
    [
      tone(sky, 0.5, 1),
      tone(sky, 0.73, 0.85),
      tone(sky, 0.93, 0.35),
      tone(sky, 0.62, 1.1),
      tone(sky, 0.8, 0.75, away),
    ],
    [
      tone(sky, 0.7, 0.6),
      tone(sky, 0.92, 0.15),
      tone(field, 0.99, 0.05),
      tone(sky, 0.84, 0.4),
      tone(field, 0.92, 0.32),
    ],
    [
      tone(sky, 0.3, 0.9),
      tone(sky, 0.54, 0.8),
      tone(sky, 0.82, 0.4),
      tone(sky, 0.66, 0.5),
      tone(sky, 0.44, 1.1),
    ],
    [
      tone(sky, 0.12, 0.3),
      tone(sky, 0.27, 0.6, away),
      tone(field, 0.62, 0.8),
      tone(sky, 0.24, 0.8),
      tone(field, 0.37, 0.65),
    ],
    [
      tone(sky, 0.2, 0.5),
      tone(sky, 0.48, 0.75, away * 1.6),
      tone(sky, 0.88, 0.35, away * 1.6),
      tone(sky, 0.44, 0.9),
      tone(field, 0.6, 0.7),
    ],
    [
      tone(field, light - 0.28, 0.85),
      tone(field, light, 1),
      tone(field, Math.min(0.97, light + 0.24), 0.5),
      tone(field, light + 0.09, 0.85, 0.2),
      tone(field, light - 0.12, 1, -0.16),
    ],
    [
      tone(pops[0], 0.45),
      tone(pops[0], between(pops[0][0], 0.66, 0.86)),
      tone(pops[0], 0.95, 0.6),
      tone(pops[1], 0.7),
      tone(pops[0], 0.6),
    ],
    [
      tone(field, 0.7, 0.7),
      tone(field, 0.9, 0.5),
      tone(field, 0.98, 0.1),
      tone(field, 0.9, 0.5),
      tone(field, 0.9, 0.5),
    ],
  ]
}

function night(palette: Palette): Pigment[] {
  const { field, sky, away, pops } = castOf(palette)
  const light = between(field[0] - 0.08, 0.43, 0.76)
  return [
    [
      tone(sky, 0.15, 0.6),
      tone(sky, 0.35, 0.95),
      tone(sky, 0.66, 0.9),
      tone(sky, 0.27, 0.9),
      tone(sky, 0.46, 0.85, away),
    ],
    [
      tone(sky, 0.36, 0.9),
      tone(sky, 0.66, 0.9),
      tone(field, 0.95, 0.25),
      tone(sky, 0.54, 1),
      tone(sky, 0.78, 0.55),
    ],
    [
      tone(sky, 0.1, 0.4),
      tone(sky, 0.24, 0.7),
      tone(sky, 0.52, 0.7),
      tone(sky, 0.32, 0.6),
      tone(sky, 0.2, 0.8),
    ],
    [
      tone(sky, 0.05, 0.1),
      tone(sky, 0.14, 0.3, away),
      tone(sky, 0.44, 0.6),
      tone(sky, 0.13, 0.4),
      tone(field, 0.25, 0.5),
    ],
    [
      tone(sky, 0.09, 0.3),
      tone(sky, 0.27, 0.6, away * 1.6),
      tone(sky, 0.66, 0.5, away * 1.6),
      tone(sky, 0.25, 0.6),
      tone(field, 0.36, 0.6),
    ],
    [
      tone(field, 0.2, 0.6),
      tone(field, light, 0.9),
      tone(field, between(field[0] + 0.24, 0.82, 0.95), 0.6),
      tone(field, light + 0.08, 0.85, 0.2),
      tone(field, light - 0.1, 1, -0.16),
    ],
    [
      tone(pops[0], 0.35, 0.8),
      tone(pops[0], between(pops[0][0], 0.66, 0.86)),
      tone(pops[0], 0.95, 0.6),
      tone(pops[1], 0.68),
      tone(pops[0], 0.6),
    ],
    [
      tone(field, between(field[0] - 0.2, 0.55, 0.72), 0.9),
      tone(field, 0.8, 0.75),
      tone(field, 0.98, 0.2),
      tone(sky, 0.68, 0.9),
      tone(field, between(field[0], 0.78, 0.9), 0.9),
    ],
  ]
}

/** All paints as one flat list for the shader. */
export const pigmentsOf = (palette: Palette) =>
  (palette.dark ? night(palette) : day(palette))
    .flat()
    .flatMap(([light, a, b]) => [clamp(light), a, b])
