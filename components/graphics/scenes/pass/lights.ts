import { rgb } from "../../film/gl"
import { accentOf, popsOf, type Palette } from "../../film/stage"

import { ASPECT, AT } from "./render"

type Color = [number, number, number]

const MOON = [AT.moon[0] * ASPECT, AT.moon[1]]

/** Light adds up only in linear numbers, not in the ones a screen takes. */
const linear = (hex: string) => rgb(hex).map((part) => part ** 2.2) as Color

const times = (color: Color, by: number) =>
  color.map((part) => part * by) as Color

const blend = (from: Color, to: Color, share: number) =>
  from.map((part, index) => part + (to[index] - part) * share) as Color

/** The hue of a color at full strength, as a lamp has it. Gray and black give white. */
function glowOf(hex: string): Color {
  const color = linear(hex)
  const most = Math.max(...color)
  return most < 0.02 ? [1, 1, 1] : times(color, 1 / most)
}

/**
 * The color of a spell. Besides tokens and steps it knows "accent", the second
 * color of the theme, and "pop-1" and "pop-2", which lie far from both.
 */
export function tintOf(palette: Palette, token = "accent"): Color {
  const { colors } = palette
  if (token === "accent") return coldOf(palette)
  if (token.startsWith("pop-")) return glowOf(popsOf(palette)[+token[4] - 1])
  return glowOf(colors[token] ?? colors.highlight)
}

/** The cold fire wants a color of its own. One-colored themes get one from far away. */
const coldOf = (palette: Palette) =>
  glowOf(
    accentOf(palette) === "highlight"
      ? palette.colors.highlight
      : popsOf(palette)[0]
  )

/** What a theme and its mode decide: the lamps, the sky, the fog and the grade. */
export interface Lights {
  moon: Color
  sky: Color
  core: Color
  fire: Color
  uniforms: Record<string, number | number[]>
}

function make(palette: Palette): Lights {
  const { colors, dark } = palette
  const step = (index: number) => linear(colors[`primary-${index}`])
  const pale = blend(glowOf(colors["primary-12"]), [1, 1, 1], 0.45)
  const core = coldOf(palette)
  const fire = glowOf(colors.primary)
  if (dark) {
    // Night: the moon draws the outlines, the fires do the rest.
    return {
      moon: times(pale, 1.5),
      sky: times(glowOf(colors["primary-8"]), 0.03),
      core: times(core, 1.1),
      fire: times(fire, 0.6),
      uniforms: {
        skyTop: times(step(1), 0.3),
        skyLow: times(step(3), 0.45),
        moonTint: times(pale, 2.4),
        starTint: times(pale, 0.9),
        moon: [...MOON, 0.215, 0],
        fogTint: times(blend(step(3), step(4), 0.5), 0.3),
        mistTint: times(blend(pale, glowOf(colors["primary-8"]), 0.5), 0.02),
        fog: [0.012, 16, 0.86, 0.06],
        ramp: [...times(linear(colors.background), 0.3), ...step(6), ...pale],
        grade: 0.2,
        floorShade: 0.82,
        film: [0.95, 1.3],
      },
    }
  }
  // Day: a pale sun behind thin cloud, bright fog, and the fires almost drowned.
  const day = blend(glowOf(colors["primary-3"]), [1, 1, 1], 0.3)
  return {
    moon: times(day, 1.1),
    sky: times(day, 0.5),
    core: times(core, 0.9),
    fire: times(fire, 0.55),
    uniforms: {
      skyTop: blend(step(4), step(6), 0.5),
      skyLow: times(day, 0.9),
      moonTint: times(day, 1.5),
      starTint: [0, 0, 0],
      moon: [...MOON, 0.15, 1],
      fogTint: blend(step(2), step(4), 0.5),
      mistTint: times(day, 0.22),
      fog: [0.014, 14, 0.82, 0.4],
      ramp: [...step(12), ...step(8), ...linear(colors.background)],
      grade: 0.42,
      floorShade: 0.2,
      film: [1.7, 1.05],
    },
  }
}

const known = new WeakMap<Palette, Lights>()

export function lightsOf(palette: Palette) {
  let lights = known.get(palette)
  if (!lights) known.set(palette, (lights = make(palette)))
  return lights
}
