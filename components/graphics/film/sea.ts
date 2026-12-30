import {
  TAU,
  accentOf,
  addLock,
  boneOf,
  clamp,
  disc,
  fill,
  fraction,
  type Point,
  type Stage,
} from "./stage"

export const ROWS = 5

/** The old Japanese wave pattern, one row at a time so a dragon fits between. */
export function drawWaves(stage: Stage, row: number, time: number) {
  const { ctx, width, height, palette } = stage
  const radius = Math.min(width, height) * (0.15 + row * 0.018)
  const level =
    height * (0.83 + row * 0.075) +
    Math.sin(time * 1.1 + row * 1.4) * height * 0.012
  const slide = time * radius * 0.42 * (row % 2 ? 1 : -1)
  const first = Math.floor(slide / (radius * 2)) - 1
  const count = Math.ceil(width / (radius * 2)) + 3
  const line = palette.dark ? "primary-2" : "card"
  const rings = [
    [row % 2 ? "chart-2" : accentOf(palette), 1],
    [line, 0.8],
    [row % 2 ? "chart-2" : accentOf(palette), 0.62],
    [line, 0.4],
    [row % 2 ? "chart-2" : accentOf(palette), 0.22],
  ] as const
  ctx.fillStyle = palette.colors[rings[0][0]]
  ctx.fillRect(0, level, width, height - level)
  for (let index = 0; index < count; index++) {
    const x = (first + index + (row % 2) * 0.5) * radius * 2 - slide + radius
    for (const [token, scale] of rings) {
      disc(stage, token, x, level, radius * scale)
    }
  }
}

/** Where the moon hangs, and how large it is. */
export function moonOf({ width, height }: Stage) {
  return {
    x: width * 0.53,
    y: height * 0.45,
    radius: Math.min(width * 0.3, height * 0.27),
  }
}

/** The sky, with a ring of light around the moon and sparkles that come and go. */
export function drawSky(stage: Stage, time: number) {
  const { ctx, width, height, palette } = stage
  const { x, y, radius } = moonOf(stage)
  const glint = palette.dark ? "chart-5" : "card"
  fill(stage, "primary-3")
  for (let index = 0; index < 34; index++) {
    const shine = Math.sin(time * (1 + (index % 4) * 0.35) + index * 2.1)
    if (shine < 0) continue
    fill(
      stage,
      glint,
      sparkle(
        fraction(index * 0.618) * width,
        fraction(index * 0.381 + 0.13) * height * 0.8,
        Math.min(width, height) * (0.008 + (index % 5) * 0.0035) * shine
      )
    )
  }

  const breath = Math.sin(time * 1.2) * 0.03
  disc(stage, "primary-4", x, y, radius * (1.62 + breath))
  disc(stage, "primary-5", x, y, radius * (1.28 + breath * 0.6))

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(time * 0.08)
  ctx.strokeStyle = palette.colors["primary-6"]
  ctx.lineWidth = radius * 0.014
  ctx.beginPath()
  ctx.arc(0, 0, radius * 1.45, 0, TAU)
  ctx.stroke()
  const marks = new Path2D()
  for (let index = 0; index < 48; index++) {
    const angle = (index / 48) * TAU
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    if (index % 8 === 0) {
      marks.addPath(
        sparkle(cos * radius * 1.45, sin * radius * 1.45, radius * 0.09)
      )
    } else {
      const dot = radius * (index % 2 ? 0.012 : 0.02)
      marks.moveTo(cos * radius * 1.8 + dot, sin * radius * 1.8)
      marks.arc(cos * radius * 1.8, sin * radius * 1.8, dot, 0, TAU)
    }
  }
  fill(stage, glint, marks)
  ctx.restore()
}

/** A star with four thin points. */
function sparkle(x: number, y: number, size: number) {
  const path = new Path2D()
  const thin = size * 0.16
  path.moveTo(x, y - size)
  path.quadraticCurveTo(x + thin * 0.6, y - thin * 0.6, x + size, y)
  path.quadraticCurveTo(x + thin * 0.6, y + thin * 0.6, x, y + size)
  path.quadraticCurveTo(x - thin * 0.6, y + thin * 0.6, x - size, y)
  path.quadraticCurveTo(x - thin * 0.6, y - thin * 0.6, x, y - size)
  path.closePath()
  return path
}

/** In shares of the moon: where, and how large. */
const SEAS = [
  [-0.3, -0.3, 0.36],
  [-0.02, -0.12, 0.26],
  [0.3, 0.34, 0.3],
  [0.05, 0.52, 0.2],
]
const CRATERS = [
  [0.42, -0.36, 0.17],
  [-0.56, 0.24, 0.15],
  [-0.2, 0.36, 0.1],
  [0.08, -0.62, 0.11],
  [0.7, 0.08, 0.1],
  [-0.28, 0.72, 0.12],
  [0.24, 0.02, 0.07],
  [-0.66, -0.2, 0.07],
  [0.5, 0.66, 0.08],
  [-0.1, -0.4, 0.06],
]

export function drawMoon(stage: Stage, time: number) {
  const { ctx, palette } = stage
  const { x, y, radius } = moonOf(stage)
  const [light, sea, hole] = palette.dark
    ? ["chart-5", "chart-3", "chart-3"]
    : ["card", "primary-3", "primary-5"]
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.clip()
  ctx.translate(x, y)
  ctx.scale(radius, radius)
  disc(stage, light, 0, 0, 1.1)
  ctx.save()
  ctx.rotate(-0.3 + time * 0.03)
  ctx.globalAlpha = palette.dark ? 0.3 : 0.8
  const seas = new Path2D()
  for (const [cx, cy, size] of SEAS) {
    seas.moveTo(cx + size, cy)
    seas.arc(cx, cy, size, 0, TAU)
  }
  fill(stage, sea, seas)
  ctx.globalAlpha = 1
  for (const [cx, cy, size] of CRATERS) {
    // The light comes from the upper left, so one wall of each lies in shadow.
    ctx.globalAlpha = palette.dark ? 0.7 : 1
    disc(stage, hole, cx, cy, size)
    ctx.globalAlpha = 1
    disc(stage, light, cx + size * 0.2, cy + size * 0.2, size * 0.8)
  }
  ctx.restore()
  // The far side turns into night.
  const night = new Path2D()
  night.arc(0, 0, 1.1, 0, TAU)
  night.arc(-0.16, -0.14, 1.04, 0, TAU, true)
  ctx.globalAlpha = palette.dark ? 0.5 : 0.75
  fill(stage, palette.dark ? "chart-3" : "primary-4", night)
  ctx.restore()
}

/** [across, down, width, speed] in shares of the picture. */
const CLOUDS = {
  far: [
    [0.16, 0.2, 0.3, 0.012],
    [0.92, 0.34, 0.34, 0.016],
  ],
  near: [
    [0.7, 0.62, 0.42, 0.03],
    [0.22, 0.56, 0.3, 0.036],
  ],
}

/** Bars of haze with round ends, as in old Japanese pictures. */
export function drawClouds(
  stage: Stage,
  time: number,
  layer: keyof typeof CLOUDS
) {
  const { width, height, palette } = stage
  const size = Math.max(Math.min(width, height * 1.4), width * 0.5)
  const path = new Path2D()
  for (const [across, down, share, speed] of CLOUDS[layer]) {
    const wide = share * size
    const thick = wide * 0.1
    // Whatever leaves on the left comes back on the right.
    const x = fraction(across - time * speed) * (width + wide * 2) - wide
    const y = down * height
    for (const [shift, row, length] of [
      [0, 0, 1],
      [0.16, -1, 0.56],
      [-0.12, 1, 0.62],
      [0.3, 2, 0.24],
    ]) {
      const left = x + (shift + (1 - length) / 2) * wide - wide / 2
      path.roundRect(
        left,
        y + row * thick,
        wide * length,
        thick * 1.04,
        thick / 2
      )
    }
  }
  // Pale ones far away, and in front a color that neither sky nor moon has.
  const far = palette.dark ? "primary-5" : "primary-2"
  const near = palette.dark ? "primary-6" : "chart-4"
  fill(stage, layer === "far" ? far : near, path)
}

/** Blossoms in the wind. */
export function drawPetals(stage: Stage, time: number, near: boolean) {
  const { width, height } = stage
  const size = Math.min(width, height)
  const path = new Path2D()
  for (let index = near ? 0 : 1; index < 26; index += 2) {
    const speed = 0.1 + (index % 5) * 0.022 + (near ? 0.06 : 0)
    const along = (index * 0.381 + time * speed) % 1.3
    const fall = Math.sin(time * 0.9 + index * 1.9) * 0.05
    addLock(path, {
      x: (along - 0.15) * width,
      y: ((index * 0.618) % 1) * height * 0.86 + (along * 0.16 + fall) * height,
      angle: time * (0.9 + (index % 3) * 0.4) + index,
      length: size * (near ? 0.05 : 0.032) * (0.8 + (index % 4) * 0.12),
      width: size * (near ? 0.034 : 0.022),
      bend: 0.3,
    })
  }
  fill(stage, near ? "primary" : "primary-7", path)
}

/** What flies up where the dragon breaks out of the water. */
export function drawSplash(stage: Stage, { x, y }: Point, time: number) {
  if (time <= 0 || time > 1.7) return
  const size = Math.min(stage.width, stage.height)
  for (let index = 0; index < 22; index++) {
    const angle = -Math.PI / 2 + Math.sin(index * 7.3) * 0.95
    const power = size * (0.75 + 0.5 * ((index * 0.618) % 1))
    disc(
      stage,
      index % 3 ? accentOf(stage.palette) : boneOf(stage.palette),
      x + Math.cos(angle) * power * time * 0.62,
      y + Math.sin(angle) * power * time + size * 0.82 * time * time,
      size * (0.008 + (index % 4) * 0.004) * clamp(2.4 - time * 1.5)
    )
  }
}
