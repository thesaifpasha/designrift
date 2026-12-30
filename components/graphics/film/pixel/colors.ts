import { accentOf, clamp, mix, popsOf, type Palette } from "../stage"

/** Lightness from 0 to 1, and two axes of color, the way eyes see them (OKLab). */
type Lab = [lightness: number, a: number, b: number]

function labOf(hex: string): Lab {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function lightOf([lightness, a, b]: Lab) {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

const isVisible = (lab: Lab) =>
  lightOf(lab).every((value) => value > -0.002 && value < 1.002)

/** As one number in the order that image data has in memory. */
function pixelOf(lab: Lab) {
  const [r, g, b] = lightOf(lab).map((value) => {
    const light = clamp(value)
    const channel =
      light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055
    return Math.round(channel * 255)
  })
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
}

const vividness = ([, a, b]: Lab) => Math.hypot(a, b)

const between = (from: Lab, to: Lab, share: number): Lab => [
  mix(from[0], to[0], share),
  mix(from[1], to[1], share),
  mix(from[2], to[2], share),
]

/** The same hue at another lightness, as vivid as asked if the color allows it. */
function shade(color: Lab, lightness: number, vivid: number): Lab {
  const own = vividness(color)
  // A gray stays gray.
  let scale = own < 0.02 ? 1 : Math.min(vivid, own * 1.15) / own
  const at = (): Lab => [lightness, color[1] * scale, color[2] * scale]
  while (scale > 0.02 && !isVisible(at())) scale *= 0.94
  return at()
}

/** How much a hue looks like the light of a lamp. */
const warmthOf = ([, a, b]: Lab) => (a * 0.25 + b) / (Math.hypot(a, b) || 1)

/** Yellow turns to mud when it gets dark. */
const isYellow = ([, a, b]: Lab) => b > 0.8 * Math.hypot(a, b) && b > 0.02

/** An old handheld has only four shades, so a theme without colors gets no more. */
const SHADES = { night: [0.15, 0.37, 0.64, 0.97], day: [0.2, 0.5, 0.78, 0.98] }

/** All colors of the picture, in the order of INK. */
export function inksOf(palette: Palette): Uint32Array {
  const { colors, dark } = palette
  const main = labOf(colors.primary)
  const second = labOf(colors[accentOf(palette)])
  // The cooler hue gets the sky and the sea, the other one the glow in it.
  const [cool, warm] =
    warmthOf(second) <= warmthOf(main) ? [second, main] : [main, second]
  const hasOneHue = hueGap(main, second) < 40
  // Two shades of one hue are a decision, and loud extras would break it.
  const isPlain = colors.highlight !== colors.primary && hasOneHue
  const pops = isPlain
    ? [colors["chart-5"], colors["chart-1"]].map(labOf)
    : popsOf(palette).map(labOf)
  const [lamp] = [main, second, ...pops].sort(
    (one, other) => warmthOf(other) - warmthOf(one)
  )
  const [pop] = pops.filter((color) => color !== lamp)
  const isMuddy = isYellow(cool)
  const family: Family = {
    main,
    cool,
    warm,
    lamp,
    pop,
    // With a single hue, only the train is vivid. That sets it apart.
    calm: isMuddy ? 0.45 : hasOneHue ? 0.7 : 1,
    lift: isMuddy ? 1 : 0,
  }
  const inks = dark ? night(family) : day(family)
  if (vividness(main) > 0.02 && !isPlain) return Uint32Array.from(inks, pixelOf)
  const shades = SHADES[dark ? "night" : "day"]
  return Uint32Array.from(inks, ([lightness, a, b]) => {
    const [nearest] = [...shades].sort(
      (one, other) => Math.abs(one - lightness) - Math.abs(other - lightness)
    )
    return pixelOf(shade([lightness, a, b], nearest, 0.13))
  })
}

function hueGap(one: Lab, other: Lab) {
  const [first, last] = [one, other].map(([, a, b]) => Math.atan2(b, a))
  const gap = (Math.abs(first - last) * 180) / Math.PI
  return Math.min(gap, 360 - gap)
}

interface Family {
  main: Lab
  cool: Lab
  warm: Lab
  lamp: Lab
  pop: Lab
  /** How vivid the surroundings are, from 0 to 1. */
  calm: number
  /** How much brighter the day has to be so that a yellow stays a yellow. */
  lift: number
}

/** A shade somewhere on the way from the cool hue to the warm one. */
const skyOf = ({ cool, warm, calm }: Family) => {
  const [from, to] = [cool, warm].map((color) => shade(color, 0.6, 0.2))
  return (share: number, lightness: number, vivid: number) =>
    shade(between(from, to, share), lightness, vivid * calm)
}

/** The band with the windows. A blue train on a blue sea needs another color. */
const bandOf = ({ main, cool, warm }: Family, own: number) =>
  main === cool && hueGap(main, warm) > 40
    ? shade(warm, 0.88, 0.17)
    : shade(main, own, 0.14)

function night(family: Family): Lab[] {
  const { main, cool, warm, lamp, pop } = family
  const sky = skyOf(family)
  // A white train would swallow its lit windows.
  const most = vividness(main) < 0.02 ? 0.78 : 0.9
  const body = Math.min(most, Math.max(0.56, main[0]))
  return [
    shade(cool, 0.13, 0.03),
    sky(0, 0.2, 0.07),
    sky(0.05, 0.265, 0.09),
    sky(0.2, 0.34, 0.11),
    sky(0.45, 0.44, 0.13),
    sky(0.8, 0.58, 0.14),
    sky(0, 0.235, 0.075),
    sky(0, 0.32, 0.1),
    sky(0.1, 0.52, 0.12),
    shade(warm, 0.88, 0.075),
    sky(0.1, 0.19, 0.055),
    sky(0.1, 0.4, 0.09),
    shade(main, body * 0.62, 0.16),
    shade(main, body, 0.3),
    bandOf(family, Math.min(0.9, Math.max(0.74, body + 0.18))),
    shade(warm, 0.965, 0.03),
    shade(lamp, 0.89, 0.14),
    shade(pop, 0.74, 0.24),
  ]
}

function day(family: Family): Lab[] {
  const { main, cool, warm, lamp, pop, lift } = family
  const sky = skyOf(family)
  const body = Math.min(0.92, Math.max(0.3, main[0]))
  return [
    shade(cool, 0.24, 0.06),
    sky(0, 0.72 + lift * 0.1, 0.13),
    sky(0.12, 0.78 + lift * 0.08, 0.11),
    sky(0.4, 0.83 + lift * 0.07, 0.09),
    sky(0.85, 0.87 + lift * 0.05, 0.1),
    sky(1, 0.92 + lift * 0.02, 0.08),
    sky(0, 0.54 + lift * 0.12, 0.14),
    sky(0, 0.64 + lift * 0.1, 0.14),
    sky(0.05, 0.8 + lift * 0.06, 0.09),
    shade(warm, 0.94, 0.05),
    sky(0.05, 0.4, 0.1),
    sky(0.1, 0.56, 0.12),
    shade(main, body * 0.7, 0.2),
    shade(main, body, 0.3),
    bandOf(family, Math.min(0.94, Math.max(0.76, body + 0.24))),
    shade(warm, 0.985, 0.015),
    shade(lamp, 0.92, 0.12),
    shade(pop, 0.7, 0.24),
  ]
}
