import { rgb } from "../gl"
import { accentOf, clamp, mix, popsOf, type Palette } from "../stage"

/** Lightness, green to red, blue to yellow: OKLab, where mixtures look right. */
type Lab = [number, number, number]

function labOf(hex: string): Lab {
  const [r, g, b] = rgb(hex).map((value) =>
    value > 0.04045 ? ((value + 0.055) / 1.055) ** 2.4 : value / 12.92
  )
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

const blend = (from: Lab, to: Lab, share: number): Lab => [
  mix(from[0], to[0], share),
  mix(from[1], to[1], share),
  mix(from[2], to[2], share),
]

/**
 * The same color, with its lightness kept between two values. A print lives from its
 * steps of light and dark, and every theme has to have them.
 */
function tone([light, a, b]: Lab, low: number, high: number): Lab {
  const kept = Math.min(high, Math.max(low, light))
  const share = kept < light ? clamp(0.25 + (0.75 * kept) / light) : 1
  return [kept, a * share, b * share]
}

/** From 1 for the same hue to 0 for one that has nothing to do with it. */
function likeness([, a, b]: Lab, [, c, d]: Lab) {
  const sizes = Math.hypot(a, b) * Math.hypot(c, d)
  return sizes < 0.0004 ? 1 : clamp((a * c + b * d) / sizes)
}

/** Boats stand out from a sky that has the same color. */
const deepen = ([light, a, b]: Lab): Lab => [light - 0.07, a * 1.08, b * 1.08]

/** One color for each plate, ready for the shader. */
export function inksOf(palette: Palette) {
  const { colors, dark } = palette
  const main = labOf(colors.primary)
  const second = labOf(colors[accentOf(palette)])
  const [pop] = popsOf(palette).map(labOf)
  const step = (index: number) => labOf(colors[`primary-${index}`])
  const same = likeness(main, second)
  // A main color as bright as yellow takes the large areas, and the stripes get dark.
  const isBright = main[0] > 0.82 && Math.hypot(main[1], main[2]) > 0.05
  if (dark) {
    const depth = tone(blend(main, step(3), 0.55), 0.26, 0.42)
    const face = tone(main, 0.56, isBright ? 0.94 : 0.8)
    // Yellow turns to mud in the dark, so there the main color takes the night over.
    const isGold = second[0] > 0.82 && same < 0.6
    const night = tone(second, 0.5 - same * 0.1, 0.68 - same * 0.2)
    const paper = tone(blend(step(1), step(2), 0.6), 0.13, 0.19)
    return {
      paper,
      fiber: blend(paper, step(11), 0.5),
      foam: tone(blend(step(12), [1, 0, 0], 0.55), 0.95, 1),
      key: tone(step(1), 0.08, 0.14),
      outline: tone(step(11), 0.7, 0.88),
      light: tone(blend(step(11), step(12), 0.35), 0.72, 0.86),
      body: isBright ? depth : face,
      deep: isBright ? face : depth,
      sky: isGold ? blend(paper, depth, 0.3) : blend(paper, night, 0.22),
      glow: isGold ? tone(second, 0.6, 0.78) : blend(night, paper, same * 0.3),
      boat: tone(second, 0.62, 0.86),
      seal: tone(pop, 0.55, 0.75),
      cloud: isGold ? depth : blend(night, paper, same * 0.3),
    }
  }
  const depth = tone(blend(main, step(12), isBright ? 0.85 : 0.62), 0.28, 0.42)
  const face = tone(main, 0.5, 0.92)
  const paper = tone(blend(step(2), step(3), 0.5), 0.94, 0.975)
  return {
    paper,
    fiber: blend(paper, step(12), 0.35),
    foam: blend(step(1), [1, 0, 0], 0.8),
    key: tone(step(12), 0.18, 0.3),
    outline: tone(step(12), 0.18, 0.3),
    light: tone(step(5), 0.8, 0.88),
    body: isBright ? depth : face,
    deep: isBright ? face : depth,
    sky: blend(paper, tone(second, 0.6, 0.9), 0.3),
    glow: tone(second, 0.6, 0.9),
    boat: deepen(tone(second, 0.6, 0.92)),
    seal: tone(pop, 0.58, 0.75),
    cloud: tone(second, 0.6, 0.9),
  }
}
