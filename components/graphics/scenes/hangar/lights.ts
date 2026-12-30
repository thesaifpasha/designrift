import { rgb } from "../../film/gl"
import { accentOf, mix, popsOf, type Palette } from "../../film/stage"

import { FULL } from "./plates"

type Color = [number, number, number]

/** A color of the theme as light: linear, and as bright as its brightest part allows. */
function glow(hex: string, white = 0): Color {
  const linear = rgb(hex).map((part) => part ** 2.2)
  const most = Math.max(...linear, 0.02)
  return linear.map((part) => mix(part / most, 1, white)) as Color
}

const surface = (hex: string) => rgb(hex).map((part) => part ** 2.2) as Color
const times = (color: Color, by: number) =>
  color.map((part) => part * by) as Color
const blend = (a: Color, b: Color, share: number) =>
  a.map((part, index) => mix(part, b[index], share)) as Color

/** How much of each group of lights is on. The warning lights and the relay breathe. */
export interface Mood {
  time: number
  /** From 0 to 1: the lights of the relay follow its health. */
  relay: number
  /** The gate shuts out sun and sky as it closes, from 0 to 1. */
  closed: number
  /** While something big happens, the practical lights go up. */
  surge: number
}

/**
 * Night and day from the same plates. At night the sun is gone, the Earth lights
 * the gate, and strips, warning lights and the relay carry the hall. By day the sun
 * floods in, the air is bright, and the lamps hardly matter.
 */
export function lightsOf(palette: Palette, mood: Mood) {
  const { colors, dark } = palette
  const [pop] = popsOf(palette)
  const accent = colors[accentOf(palette)]
  const pale = colors[dark ? "primary-12" : "primary-1"]
  const main = colors[dark ? "primary-9" : "primary-9"]
  const beat = 0.5 + 0.5 * Math.sin(mood.time * 3.1)
  const breath = 0.86 + 0.14 * Math.sin(mood.time * 1.3)
  const hum = 1 + 0.025 * Math.sin(mood.time * 23) * Math.sin(mood.time * 3.7)
  const k = dark
    ? {
        sun: 0.04,
        sky: 1.6,
        strips: 0.62,
        warn: 1.0,
        relay: 1.5,
        signs: 1.4,
        air: 0.005,
      }
    : {
        sun: 1.7,
        sky: 2.4,
        strips: 0.55,
        warn: 0.6,
        relay: 1.2,
        signs: 1.0,
        air: 0.011,
      }
  const strips = glow(main, dark ? 0.38 : 0.6)
  const sun = glow(pale, 0.5)
  const sky = glow(dark ? colors["primary-11"] : colors["primary-6"], 0.25)
  const tinted = glow(colors[dark ? "primary-9" : "primary-8"], 0.35)
  const fogLight = blend(
    times(strips, k.strips * 0.22),
    tinted,
    dark ? 0.12 : 0.8
  )
  const relay = k.relay * breath * (0.35 + 0.65 * mood.relay) * (1 + mood.surge)
  return {
    cSun: times(sun, k.sun),
    cSky: times(sky, k.sky),
    cStrips: times(strips, k.strips * hum * (1 + 0.5 * mood.surge)),
    cWarn: times(glow(pop, 0.1), k.warn * (0.45 + 0.75 * beat * beat)),
    cRelay: times(glow(accent, 0.12), relay),
    cSigns: times(glow(accent, 0.3), k.signs),
    cFlash: glow(accent, 0.6),
    cEye: times(glow(colors.destructive, 0.08), 0.3),
    cHeat: glow(pop, 0.3),
    cDoor: times(strips, k.strips * 1.2),
    fog: times(fogLight, dark ? 0.22 : (1 - 0.5 * mood.closed) * 0.75),
    paintA: blend(surface(colors.primary), [1, 1, 1], 0.12),
    paintB: blend(glow(pop), [1, 1, 1], 0.2),
    paintFoe: blend(glow(colors.destructive), [1, 1, 1], 0.1),
    land: times(glow(pale, 0.7), dark ? 1.5 : 1.1),
    sea: times(glow(accent, 0.15), dark ? 1.3 : 0.9),
    star: glow(pale, 0.6),
    scan: times(glow(accent, 0.35), dark ? 1.6 : 2.4),
    paper: surface(colors[dark ? "primary-2" : "primary-7"]),
    /** Exposure, how vivid, contrast, and how much of the paper lies over the dark. */
    grade: dark ? [1.35, 1.1, 1.18, 0] : [1.5, 1.1, 1.2, 0],
    haze: k.air,
    /** By day a flash is less of an event. */
    glare: dark ? 1 : 0.5,
    /** Where the air glows: the middle of the gate in the plates, how wide, how much. */
    beam: [0.5, 0.57, 0.34, dark ? 1.2 : 2],
  }
}

export type Lights = ReturnType<typeof lightsOf>

/** Multiplies the lights of the hall by what full white means in each plate. */
export const scaled = (lights: Lights, of: keyof typeof FULL) => {
  const full: Record<string, number> = FULL[of]
  const lit = (name: string, color: number[]) =>
    color.map((part) => part * (full[name] ?? 1))
  return {
    ...lights,
    cSun: lit("sun", lights.cSun),
    cSky: lit("sky", lights.cSky),
    cStrips: lit("strips", lights.cStrips),
    cWarn: lit("warn", lights.cWarn),
    cRelay: lit("relay", lights.cRelay),
    cSigns: lit("signs", lights.cSigns),
    cFlash: lit("flash", lights.cFlash),
    cEye: lit("eye", lights.cEye),
    cHeat: lit("heat", lights.cHeat),
    cDoor: lit("door", lights.cDoor),
  }
}
