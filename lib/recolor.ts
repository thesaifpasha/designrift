import Color from "colorjs.io"

import { parseColor, toOklch, type Oklch } from "@/lib/engine/color"

/*
 * Puts ready-made artwork into a theme. Colors become families by hue: the
 * strongest one takes the brand color, the others follow in the order of the
 * charts. Lighter and darker shades turn into mixes with the page and its text,
 * so they swap sides in dark mode like everything else does.
 *
 * The result only uses variables that every shadcn/ui project has.
 */

const FAMILIES = ["primary", "chart-2", "chart-4", "chart-3", "chart-5"]
/** Colors this close on the wheel are shades of one color. */
const HUE_REACH = 32
const GRAY = 0.035
/** Roughly the lightness of text on a light page. */
const INK = 0.2
/** How much lighter or darker than the main color another one may count. */
const APART = 0.2

interface Shade extends Oklch {
  color: string
  alpha: number
  weight: number
}

/** The variable or mix that takes the place of each color. */
export function matchColors(colors: Iterable<string>): Map<string, string> {
  const shades = new Map<string, Shade>()
  for (const color of colors) {
    const known = shades.get(color)
    const shade = known ?? readShade(color)
    if (shade) shades.set(color, { ...shade, weight: shade.weight + 1 })
  }

  const all = [...shades.values()]
  const result = new Map<string, string>()
  const set = ({ color, alpha }: Shade, match: string) =>
    result.set(
      color,
      alpha === 1
        ? match
        : `color-mix(in oklab, ${match} ${Math.round(alpha * 100)}%, transparent)`
    )
  for (const shade of all.filter(({ c }) => c < GRAY)) {
    set(shade, mix("foreground", (1 - shade.l) / (1 - INK), "background"))
  }
  const families = groupByHue(all.filter(({ c }) => c >= GRAY))
  const bases = families.map((family) =>
    family.reduce((best, shade) =>
      strength(shade) > strength(best) ? shade : best
    )
  )
  families.forEach((family, index) => {
    const token = FAMILIES[Math.min(index, FAMILIES.length - 1)]
    // Navy next to gold has to stay dark, even in a theme whose colors are all
    // equally light. So whatever lies further apart is mixed as well.
    const apart = bases[index].l - bases[0].l
    const pure = bases[0].l + Math.max(-APART, Math.min(APART, apart))
    for (const shade of family) {
      const { l } = shade
      set(
        shade,
        l >= pure
          ? mix(token, (1.02 - l) / (1.02 - pure), "background")
          : mix(token, (l - INK) / Math.max(0.05, pure - INK), "foreground")
      )
    }
  })
  return result
}

function readShade(color: string): Shade | undefined {
  try {
    const solid = new Color(color)
    const alpha = Number(solid.alpha)
    if (alpha === 0) return undefined
    solid.alpha = 1
    const hex = parseColor(solid.toString({ format: "hex" }))
    return hex ? { color, alpha, weight: 0, ...toOklch(hex) } : undefined
  } catch {
    // Not a color after all, so it stays as it is.
    return undefined
  }
}

const strength = ({ c, weight }: Shade) => c * Math.sqrt(weight)

/** Families of similar hue, the strongest first. */
function groupByHue(shades: Shade[]): Shade[][] {
  const families: Shade[][] = []
  for (const shade of shades.toSorted((a, b) => strength(b) - strength(a))) {
    const home = families.find(([first]) => {
      const apart = Math.abs(first.h - shade.h) % 360
      return Math.min(apart, 360 - apart) <= HUE_REACH
    })
    if (home) home.push(shade)
    else families.push([shade])
  }
  const total = (family: Shade[]) =>
    family.reduce((sum, shade) => sum + strength(shade), 0)
  return families.sort((a, b) => total(b) - total(a))
}

function mix(token: string, share: number, other: string) {
  const percent = Math.round(Math.min(1, Math.max(0, share)) * 100)
  if (percent >= 97) return `var(--${token})`
  if (percent <= 3) return `var(--${other})`
  return `color-mix(in oklab, var(--${token}) ${percent}%, var(--${other}))`
}

/** A comment, a block of raw text or a tag. Whatever lies in between is text. */
const PIECES =
  /(<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<(?:"[^"]*"|'[^']*'|[^"'>])*>)/
const TAG = /^<(\/?)(?:[\w.-]+:)?([\w.-]+)/
const ATTRIBUTE = /([\w:.-]+)(\s*=\s*)("[^"]*"|'[^']*')/g
/** Attributes and properties that hold a color. */
const PAINT = /^(?:fill|stroke|stop-color|flood-color|lighting-color|color)$/
const PAINT_IN_CSS =
  /((?:^|[;{\s"'])(?:fill|stroke|stop-color|flood-color|lighting-color|color|background(?:-color)?|--[\w-]+)\s*:)([^;}"']*)/gi
/** What may be a color, and references, so that nothing inside them is one. */
const VALUES = /url\([^)]*\)|#[\da-f]{3,8}\b|\b[a-z-]+\([^()]*\)|[a-z]+/gi

/** Swaps every color of a drawing, but no text and no name that looks like one. */
function swapColors(svg: string, swap: (color: string) => string): string {
  const inValue = (value: string) => value.replace(VALUES, swap)
  const inStyles = (css: string) =>
    css.replace(PAINT_IN_CSS, (_, name, value) => name + inValue(value))
  let inSheet = false
  let kept = 0
  return svg
    .split(PIECES)
    .map((piece) => {
      const [, end, name] = TAG.exec(piece) ?? []
      if (!name) return inSheet ? inStyles(piece) : piece
      const opens = !end && !piece.endsWith("/>")
      if (name === "style") inSheet = opens
      // These work with how light a color is, so theirs have to stay.
      if (name === "mask" || name === "filter") {
        if (end) kept--
        else if (opens) kept++
        // Black is what nobody has to write down.
        return name === "mask" && !end && !/\sfill\s*=/.test(piece)
          ? piece.replace(/\/?>$/, ' fill="#000"$&')
          : piece
      }
      if (kept > 0) return piece
      return piece.replace(ATTRIBUTE, (whole, attribute, equals, value) => {
        if (PAINT.test(attribute)) return attribute + equals + inValue(value)
        if (attribute === "style") return attribute + equals + inStyles(value)
        return whole
      })
    })
    .join("")
}

const ROOT = /<(?:[\w.-]+:)?svg\b(?:"[^"]*"|'[^']*'|[^"'>])*>/i

/** An SVG whose colors follow the theme of the page it is placed in. */
export function recolorSvg(svg: string): string {
  const colors: string[] = []
  swapColors(svg, (color) => {
    colors.push(color)
    return color
  })
  // Shapes without a color are black, and that has to follow the theme as well.
  const matches = matchColors(["#000", ...colors])
  return swapColors(svg, (color) => matches.get(color) ?? color).replace(
    ROOT,
    (root) =>
      /\sfill\s*=/.test(root)
        ? root
        : root.replace(/^<(?:[\w.-]+:)?svg/i, '$& fill="var(--foreground)"')
  )
}

interface LottieNode {
  ty?: string | number
  /** The color of a fill or a line, from 0 to 1. */
  c?: { a?: number; k?: unknown }
  /** A gradient: for each stop its place and its color. */
  g?: { p: number; k: { a?: number; k?: unknown } }
  /** The color of a solid layer, as hex. */
  sc?: unknown
  /** The color of a text, from 0 to 1. */
  fc?: unknown
}

/** The player keeps colors as 32 bit numbers, which can tip the rounding. */
function rgb(parts: number[], round: (value: number) => number) {
  const color = parts.slice(0, 3)
  // Very old files count to 255 already.
  const scale = color.some((part) => part > 1) ? 1 : 255
  return `rgb(${color.map((part) => round(Math.fround(part * scale)))})`
}

/** Every color in a Lottie file, once per use, as lottie-web writes it. */
export function lottieColors(node: unknown, found: string[] = []): string[] {
  if (Array.isArray(node)) node.forEach((entry) => lottieColors(entry, found))
  else if (node && typeof node === "object") {
    const { ty, c, g, sc, fc } = node as LottieNode
    if ((ty === "fl" || ty === "st") && !c?.a && Array.isArray(c?.k)) {
      found.push(rgb(c.k, Math.floor))
    }
    if ((ty === "gf" || ty === "gs") && !g?.k.a && Array.isArray(g?.k.k)) {
      for (let stop = 0; stop < g.p; stop++) {
        found.push(rgb(g.k.k.slice(stop * 4 + 1), Math.round))
      }
    }
    if (ty === 1 && typeof sc === "string") found.push(sc)
    if (Array.isArray(fc)) found.push(rgb(fc, Math.round))
    Object.values(node).forEach((entry) => lottieColors(entry, found))
  }
  return found
}

/**
 * CSS rules that put a Lottie animation into the theme. The file stays as it is:
 * lottie-web, drawing SVG, writes each color into an attribute, and rules win
 * over attributes.
 */
export function recolorLottie(file: unknown, scope: string): string {
  return [...matchColors(lottieColors(file))]
    .flatMap(([color, match]) =>
      ["fill", "stroke", "stop-color"].map(
        (name) => `${scope} [${name}="${color}"] { ${name}: ${match}; }`
      )
    )
    .join("\n")
}
