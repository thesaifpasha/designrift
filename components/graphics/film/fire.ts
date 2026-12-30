import {
  accentOf,
  addLock,
  boneOf,
  clamp,
  disc,
  fill,
  mix,
  smooth,
  type Stage,
} from "./stage"

const STEPS = 16

/** From the outer edge to the core, always getting brighter. */
const heatOf = ({ palette }: Stage) => [
  palette.dark ? "chart-4" : "chart-3",
  accentOf(palette),
  palette.dark ? "chart-3" : "chart-4",
  boneOf(palette),
]

/** A tongue of fire from the origin to the right, licking along both edges. */
function flame(
  reach: number,
  spread: number,
  root: number,
  time: number,
  seed: number
) {
  const edge = (side: number) =>
    Array.from({ length: STEPS + 1 }, (_, index) => {
      const share = index / STEPS
      const lick =
        Math.sin(share * 10 - time * 12 + seed + side) * 0.26 +
        Math.sin(share * 21 - time * 19 + seed * 2) * 0.12
      const half =
        mix(root, spread, share ** 0.8) *
        (1 + lick * share) *
        (1 - share ** 5 * 0.7)
      return { x: share * reach, y: side * half }
    })
  const tip = {
    x: reach * (1.12 + 0.06 * Math.sin(time * 15 + seed)),
    y: spread * 0.2 * Math.sin(time * 11 + seed),
  }
  return smooth([...edge(-1), tip, ...edge(1).toReversed()])
}

/** Flames that come off the edge and go their own way. */
function sparks(reach: number, spread: number, time: number) {
  const path = new Path2D()
  for (let index = 0; index < 18; index++) {
    const life = (time * (0.9 + (index % 4) * 0.17) + index * 0.381) % 1
    const side = index % 2 ? 1 : -1
    addLock(path, {
      x: reach * (0.35 + life * 0.95),
      y:
        side *
        spread *
        (0.55 + ((index * 0.618) % 1) * 0.55 + life * 0.5) *
        (0.4 + life * 0.7),
      angle: side * (0.5 - life * 0.2) + Math.sin(time * 6 + index) * 0.3,
      length: spread * 0.46 * (1 - life),
      width: spread * 0.17 * (1 - life),
      bend: side * -0.3,
    })
  }
  return path
}

/**
 * Fire that starts at the origin and goes to the right.
 * @param power From 0 to 1.
 */
export function drawFire(
  stage: Stage,
  {
    power,
    reach,
    root,
    time,
  }: { power: number; reach: number; root: number; time: number }
) {
  if (power <= 0) return
  const far = reach * power
  const wide = reach * 0.3 * power
  const [edge, body, inner, core] = heatOf(stage)
  fill(stage, body, sparks(far, wide, time))
  fill(stage, edge, flame(far * 1.08, wide * 1.12, root * 1.25, time, 0))
  fill(stage, body, flame(far, wide * 0.88, root, time, 2))
  fill(stage, inner, flame(far * 0.82, wide * 0.6, root * 0.72, time, 4))
  fill(stage, core, flame(far * 0.58, wide * 0.32, root * 0.42, time, 6))
}

/** Flames side by side on a level: round at the bottom, pointed and leaning. */
function blaze(
  { width, height }: Stage,
  level: number,
  tall: number,
  time: number,
  seed: number
) {
  const count = Math.max(5, Math.round(width / height / 0.24))
  const wide = width / count
  // Large and small ones in turn, sliding along slowly.
  const start = (((time * 0.22 + seed * 0.37) % 1) - 1.5) * wide
  const path = new Path2D()
  path.moveTo(start - wide, height * 3)
  path.lineTo(start, level)
  for (let index = 0; index < count + 3; index++) {
    const left = start + index * wide
    const own =
      (index % 2 ? 0.62 : 1) *
      (0.86 + 0.14 * Math.sin(index * 2.7 + time * 6.5 + seed))
    const lean = wide * (0.34 + 0.3 * Math.sin(time * 3.6 + index * 1.4 + seed))
    const up = (share: number) => level - tall * own * share
    path.bezierCurveTo(
      left - wide * 0.3,
      up(0.42),
      left + wide * 0.46,
      up(0.46),
      left + wide * 0.5 + lean,
      up(1)
    )
    path.bezierCurveTo(
      left + wide * 0.62 + lean * 0.4,
      up(0.6),
      left + wide * 1.34,
      up(0.4),
      left + wide,
      level
    )
  }
  path.lineTo(start + (count + 4) * wide, height * 3)
  path.closePath()
  return path
}

/**
 * Everything burns: flames rise from below until they fill the picture, and what
 * comes up behind them is the next scene.
 * @param size From 0 to 1.
 */
export function drawBlaze(
  stage: Stage,
  size: number,
  time: number,
  inside: () => void
) {
  if (size <= 0) return
  const { ctx, height } = stage
  const tall = height * 0.62
  const level = (layer: number) => height * (1.66 - size * 2.4 + layer * 0.15)
  heatOf(stage).forEach((token, layer) =>
    fill(
      stage,
      token,
      blaze(stage, level(layer), tall * (1 - layer * 0.1), time, layer * 1.7)
    )
  )
  ctx.save()
  ctx.clip(blaze(stage, level(4), tall * 0.55, time, 7))
  inside()
  ctx.restore()
}

/** Glowing dots that rise wherever it has been burning. */
export function drawEmbers(stage: Stage, time: number, amount: number) {
  if (amount <= 0) return
  const { width, height } = stage
  const size = Math.min(width, height)
  for (let index = 0; index < 24; index++) {
    const life = (time * (0.3 + (index % 5) * 0.06) + index * 0.618) % 1
    disc(
      stage,
      index % 3 ? accentOf(stage.palette) : "chart-3",
      width * ((index * 0.381) % 1) + Math.sin(time * 2 + index) * size * 0.03,
      height * (1.05 - life * 1.1),
      size * (0.004 + (index % 4) * 0.0025) * clamp(amount) * (1 - life * 0.6)
    )
  }
}
