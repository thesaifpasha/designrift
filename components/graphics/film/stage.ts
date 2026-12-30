/** What the film needs to know about a theme. */
export interface Palette {
  dark: boolean
  /** Tokens and steps by name, such as "highlight" or "primary-4". */
  colors: Record<string, string>
}

/** Everything needed to draw one moment. */
export interface Stage {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  palette: Palette
}

export interface Point {
  x: number
  y: number
}

export const TAU = Math.PI * 2

export const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share

export const clamp = (value: number) => Math.min(1, Math.max(0, value))

export const ease = {
  in: (x: number) => x ** 3,
  out: (x: number) => 1 - (1 - x) ** 3,
  inOut: (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2),
  /** As soft as it gets, for silk and breathing. */
  soft: (x: number) => x * x * x * (x * (x * 6 - 15) + 10),
}

/** How far a time is on its way between two moments, from 0 to 1. */
export const between = (
  time: number,
  from: number,
  to: number,
  easing = ease.inOut
) => easing(clamp((time - from) / (to - from)))

/** 1 between two moments and 0 outside, with soft ends. */
export const during = (time: number, from: number, to: number, soft = 0.3) =>
  between(time, from, from + soft) * (1 - between(time, to, to + soft))

/** What is left after the whole number, for negative times as well. */
export const fraction = (value: number) => value - Math.floor(value)

/**
 * The second color. In a theme with only one, a lighter relative takes its place,
 * so nothing ever sinks into the main color.
 */
export const accentOf = ({ colors }: Palette) =>
  colors.highlight === colors.primary ? "chart-2" : "highlight"

/** Bones, teeth and glints stay bright at night, and pupils stay dark. */
export const boneOf = ({ dark }: Palette) => (dark ? "chart-5" : "card")
export const inkOf = ({ dark }: Palette) => (dark ? "card" : "chart-5")

const channelsOf = (hex: string) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)

/** Whether dark lines show up better on a color than bright ones. */
export function isBright(hex: string) {
  const [r, g, b] = channelsOf(hex)
  return r * 0.3 + g * 0.59 + b * 0.11 > 0.5
}

/** Hue in degrees, and how vivid the color is from 0 to 1. */
function hueOf(hex: string) {
  const [r, g, b] = channelsOf(hex)
  const [low, high] = [Math.min(r, g, b), Math.max(r, g, b)]
  const range = high - low
  if (range < 0.01) return { hue: 0, vivid: 0 }
  const turn =
    high === r
      ? (g - b) / range
      : high === g
        ? (b - r) / range + 2
        : (r - g) / range + 4
  return {
    hue: (turn * 60 + 360) % 360,
    vivid: range / (1 - Math.abs(high + low - 1)),
  }
}

/** A loud color of any hue. */
function neon(hue: number) {
  const channel = (offset: number) => {
    const at = (offset + hue / 30) % 12
    const value = 0.64 - 0.33 * Math.max(-1, Math.min(at - 3, 9 - at, 1))
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0")
  }
  return `#${channel(0)}${channel(8)}${channel(4)}`
}

/**
 * Two more colors for loud pictures. They sit in the widest gap that the colors of
 * the theme leave on the color wheel, so all four always belong together. A theme
 * without any color stays that way.
 */
export function popsOf(palette: Palette): [string, string] {
  const { colors } = palette
  const vivid = [colors.primary, colors[accentOf(palette)]]
    .map(hueOf)
    .filter((color) => color.vivid > 0.12)
  if (vivid.length === 0) return [colors["chart-2"], colors["chart-4"]]
  const from = vivid[0].hue
  const ahead = (vivid.at(-1)!.hue - from + 360) % 360
  // The longer way round from one to the other, in three equal steps.
  const gap = ahead > 180 ? ahead : ahead - 360
  return [
    neon((from + gap / 3 + 360) % 360),
    neon((from + (gap * 2) / 3 + 360) % 360),
  ]
}

/** Does something with a drawing only once, however often it comes back. */
export function remember<T>(make: (d: string) => T) {
  const known = new Map<string, T>()
  return (d: string) => {
    let result = known.get(d)
    if (result === undefined) known.set(d, (result = make(d)))
    return result
  }
}

export const pathOf = remember((d) => new Path2D(d))

export function fill(stage: Stage, token: string, path?: Path2D) {
  const { ctx, width, height, palette } = stage
  ctx.fillStyle = palette.colors[token]
  if (path) ctx.fill(path)
  else ctx.fillRect(0, 0, width, height)
}

export function disc(
  stage: Stage,
  token: string,
  x: number,
  y: number,
  radius: number
) {
  if (radius <= 0) return
  const { ctx, palette } = stage
  ctx.fillStyle = palette.colors[token]
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.fill()
}

/** A closed shape through points, without corners. */
export function smooth(points: Point[]): Path2D {
  const path = new Path2D()
  const last = points.length - 1
  path.moveTo(
    (points[last].x + points[0].x) / 2,
    (points[last].y + points[0].y) / 2
  )
  points.forEach(({ x, y }, index) => {
    const next = points[index === last ? 0 : index + 1]
    path.quadraticCurveTo(x, y, (x + next.x) / 2, (y + next.y) / 2)
  })
  path.closePath()
  return path
}

/**
 * A lock of hair, a flame, a petal or a claw: broad at its root, bent on the way
 * and pointed at the end. Adds itself to a path, so many can be filled at once.
 */
export function addLock(
  path: Path2D,
  {
    x,
    y,
    angle,
    length,
    width,
    bend = 0,
  }: Point & {
    angle: number
    length: number
    width: number
    /** How far the tip swings aside, in lengths. */
    bend?: number
  }
) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  const at = (along: number, aside: number): [number, number] => [
    x +
      cos * along * length -
      sin * (aside * width + along * along * bend * length),
    y +
      sin * along * length +
      cos * (aside * width + along * along * bend * length),
  ]
  path.moveTo(...at(0, -0.42))
  path.bezierCurveTo(...at(0.22, -0.72), ...at(0.62, -0.42), ...at(1, 0))
  path.bezierCurveTo(...at(0.66, 0.3), ...at(0.3, 0.72), ...at(0, 0.42))
  path.closePath()
}

/** A line that gets thinner towards its end, such as a whisker. */
export function taper(points: Point[], width: number): Path2D {
  const path = new Path2D()
  const count = points.length - 1
  const side = (index: number, sign: number): [number, number] => {
    const before = points[Math.max(0, index - 1)]
    const after = points[Math.min(count, index + 1)]
    const size = Math.hypot(after.x - before.x, after.y - before.y) || 1
    const half = (sign * width * (1 - index / count) ** 0.8) / 2
    return [
      points[index].x - ((after.y - before.y) / size) * half,
      points[index].y + ((after.x - before.x) / size) * half,
    ]
  }
  path.moveTo(...side(0, 1))
  for (let index = 1; index <= count; index++) path.lineTo(...side(index, 1))
  for (let index = count; index >= 0; index--) path.lineTo(...side(index, -1))
  path.closePath()
  return path
}
