import { TAU } from "../stage"

import { DRAWINGS, LOOP, type Layout } from "./scene"
import {
  INK,
  box,
  chance,
  createSheet,
  dot,
  isDithered,
  type Sheet,
} from "./sheet"

const SKY = [INK.zenith, INK.high, INK.middle, INK.low, INK.haze]

/** Everything so far away that it never moves. */
export function drawBackdrop(layout: Layout, dark: boolean): Sheet {
  const sheet = createSheet(layout.width, layout.height)
  drawSky(sheet, layout, dark)
  if (dark) drawStars(sheet, layout)
  drawMoon(sheet, layout, dark)
  return sheet
}

/** Bands of color with a dithered seam, and rings of light around the moon. */
function drawSky(
  sheet: Sheet,
  { width, horizon, moon }: Layout,
  dark: boolean
) {
  // The evening glow reaches higher than the last light of the night.
  const [bend, warmth] = dark ? [1.5, 3.5] : [1.15, 3.9]
  for (let y = 0; y < horizon; y++) {
    for (let x = 0; x < width; x++) {
      const distance = Math.hypot(x - moon.x, y - moon.y) / moon.radius
      const halo = Math.max(0, 1 - (distance - 1) / 1.7) * 1.7
      const value = Math.min(3.99, (y / horizon) ** bend * warmth + halo)
      const step = Math.floor(value)
      // Flat in the middle of a band, so the dots gather around the seams.
      const share = (value - step - 0.5) * 1.9 + 0.5
      dot(sheet, x, y, SKY[step + (isDithered(x, y, share) ? 1 : 0)])
    }
  }
}

function drawStars(sheet: Sheet, { width, horizon, moon }: Layout) {
  const count = Math.round((width * horizon) / 210)
  for (let index = 0; index < count; index++) {
    const x = Math.floor(((index * 0.618034) % 1) * width)
    const y = Math.floor(chance(index, 3) ** 1.3 * horizon * 0.86)
    if (Math.hypot(x - moon.x, y - moon.y) < moon.radius * 1.9) continue
    const size = chance(index, 9)
    if (size > 0.93) {
      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ])
        dot(sheet, x + dx, y + dy, INK.low)
      dot(sheet, x, y, INK.white)
    } else dot(sheet, x, y, size > 0.62 ? INK.bright : INK.low)
  }
}

/** Dark plains, in shares of the radius: across, down, wide, high. */
const PLAINS = [
  [-0.3, -0.5, 0.3, 0.17],
  [-0.52, -0.2, 0.26, 0.3],
  [-0.2, -0.22, 0.26, 0.14],
  [-0.5, 0.2, 0.18, 0.2],
  [0.12, -0.36, 0.24, 0.1],
  [0.42, -0.2, 0.26, 0.13],
  [0.62, 0.02, 0.13, 0.16],
  [0.02, 0.56, 0.12, 0.07],
  [0.3, 0.36, 0.08, 0.07],
]

function drawMoon(sheet: Sheet, { moon }: Layout, dark: boolean) {
  const { radius } = moon
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      if (Math.hypot(x, y) > radius + 0.3) continue
      if (!dark) {
        const core = (0.92 - Math.hypot(x, y) / radius) * 5
        const isHot = isDithered(x, y, core)
        dot(sheet, moon.x + x, moon.y + y, isHot ? INK.white : INK.glow)
        continue
      }
      const isPlain = PLAINS.some(
        ([across, down, wide, high]) =>
          Math.hypot((x / radius - across) / wide, (y / radius - down) / high) <
          1
      )
      // The lower left lies a little in the shadow.
      const edge = Math.hypot(x - radius * 0.16, y + radius * 0.16) / radius
      const isShaded = edge > 1.03
      dot(
        sheet,
        moon.x + x,
        moon.y + y,
        isPlain || isShaded ? INK.pearl : INK.white
      )
    }
  }
}

/** Center and radius in pixels, seen from the left end of the cloud's floor. */
type Puff = [x: number, y: number, radius: number]

const TOWER: Puff[] = [
  [24, -55, 5],
  [55, -54, 6],
  [64, -43, 7],
  [16, -43, 6],
  [4, -31, 6],
  [77, -29, 6],
  [87, -17, 6],
  [-8, -16, 6],
  [96, -5, 5],
  [40, -52, 9],
  [30, -44, 11],
  [50, -42, 12],
  [18, -30, 12],
  [62, -30, 11],
  [40, -32, 15],
  [6, -18, 12],
  [74, -15, 11],
  [26, -18, 14],
  [54, -18, 15],
  [86, -4, 8],
  [66, -5, 10],
  [38, -5, 13],
  [12, -3, 12],
  [-6, -2, 9],
]

const HEAP: Puff[] = [
  [24, -19, 4],
  [10, -11, 5],
  [47, -11, 4],
  [57, -3, 4],
  [30, -14, 7],
  [18, -11, 8],
  [40, -8, 7],
  [28, -7, 9],
  [8, -3, 7],
  [50, -2, 6],
  [36, -1, 7],
  [18, -1, 8],
]

/** Round heaps, lit from where the moon is. They breathe a little. */
function drawPuffs(
  { sheet, frame, dark }: { sheet: Sheet; frame: number; dark: boolean },
  puffs: Puff[],
  left: number,
  floor: number,
  light: number
) {
  const turn = (frame / DRAWINGS / LOOP) * TAU
  const moved = puffs.map(([x, y, radius], index) => [
    left + x + Math.sin(turn + index * 2.4) * 1.6,
    floor + y + Math.cos(turn + index * 1.7) * 1.3,
    radius,
  ])
  const tones = dark
    ? [INK.bright, INK.haze, INK.low, INK.middle]
    : [INK.white, INK.haze, INK.low, INK.low]
  const top = Math.floor(Math.min(...moved.map(([, y, r]) => y - r)))
  const from = Math.floor(Math.min(...moved.map(([x, , r]) => x - r)))
  const to = Math.ceil(Math.max(...moved.map(([x, , r]) => x + r)))
  for (let y = top; y < floor; y++) {
    for (let x = from; x <= to; x++) {
      for (let index = moved.length - 1; index >= 0; index--) {
        const [cx, cy, radius] = moved[index]
        const [dx, dy] = [x - cx, y - cy]
        if (dx * dx + dy * dy > radius * radius) continue
        // Round lights inside the round shape, pushed towards the moon.
        const inside = (push: number, size: number) =>
          (dx - light * push * radius) ** 2 + (dy + push * radius) ** 2 <
          (size * radius) ** 2
        // By night only the rim that faces the moon is bright.
        const tone = dark
          ? !inside(-0.13, 1)
            ? 0
            : inside(0.36, 0.8)
              ? 1
              : 2
          : inside(0.42, 0.62)
            ? 0
            : inside(0.24, 0.92)
              ? 1
              : 2
        // The lower part lies in the haze.
        const isLow = isDithered(x, y, 1 - (floor - y) / (floor - top) / 0.4)
        dot(sheet, x, y, tones[Math.min(3, tone + (isLow ? 1 : 0))])
        break
      }
    }
  }
}

/** How many drawings the clouds stay the same. */
export const CLOUD_HOLD = 3

export function drawClouds(
  sheet: Sheet,
  layout: Layout,
  dark: boolean,
  frame: number
) {
  const { width, horizon, moon } = layout
  const base = { sheet, frame, dark }
  drawPuffs(base, TOWER, moon.x - 176, horizon + 8, 0.66)
  drawPuffs(base, HEAP, moon.x + 34, horizon + 1, -0.66)
  if (horizon > 112) {
    drawPuffs(base, HEAP, Math.round(width * 0.04), horizon - 78, 0.66)
  }
  drawStreaks(sheet, layout, frame, dark)
}

/** Thin bars that drift, grow and melt away again. */
function drawStreaks(
  sheet: Sheet,
  { width, moon, horizon }: Layout,
  frame: number,
  dark: boolean
) {
  const count = Math.round(horizon / 9)
  for (let index = 0; index < count; index++) {
    const life = (frame / (LOOP * DRAWINGS) + index * 0.382) % 1
    const size = Math.sin(life * Math.PI) ** 0.6
    const length = Math.round((26 + chance(index, 5) * 34) * size)
    if (length < 4) continue
    const spread = index % 3 ? width : moon.radius * 3
    const middle = index % 3 ? width / 2 : moon.x
    const x = Math.round(
      middle + (chance(index, 1) - 0.5) * spread - (life - 0.5) * 34
    )
    const y = Math.round(moon.y * 0.5 + chance(index, 2) * (horizon * 0.55))
    const ink = y > horizon * 0.6 ? INK.haze : dark ? INK.low : INK.white
    box(sheet, x - (length >> 1), y, length, 1, ink)
    box(sheet, x - (length >> 2) + 3, y - 1, length >> 1, 1, ink)
    if (index % 2) box(sheet, x - (length >> 1) - 5, y + 2, length >> 2, 1, ink)
  }
}
