import { between, during, ease } from "../stage"

/** Which color a drop has. The numbers are the places in the list of inks. */
const PAPER = 0
const MAIN = 1
const ACCENT = 2
const DEEP = 3
const SOFT = 4
const POP = 5

/**
 * Where from the center (-1 to 1 on both axes), how large, and which ink. A drop
 * can also be a whole series of drops in two inks that fell onto the same spot.
 */
type Drop = readonly [
  x: number,
  y: number,
  radius: number,
  ink: number,
  second?: number,
  rings?: number,
]

/**
 * The stones that fill the whole bath at the start and again at the end. Each one
 * falls into the ones before it, so nothing older can stay between them.
 */
const STONES: Drop[] = [
  [0, 0, 0.52, MAIN],
  [0.34, 0.12, 0.3, DEEP, PAPER, 5],
  [-0.46, -0.24, 0.3, ACCENT],
  [-0.12, 0.55, 0.26, PAPER, MAIN, 4],
  [0.05, -0.55, 0.25, SOFT],
  [0.36, 0.12, 0.24, MAIN],
  [-0.45, -0.22, 0.25, MAIN, PAPER, 7],
  [0.72, -0.62, 0.17, ACCENT, PAPER, 5],
  [-0.78, 0.62, 0.2, DEEP],
  [0.06, -0.54, 0.22, MAIN],
  [-0.12, 0.54, 0.2, ACCENT],
  [0.76, 0.7, 0.16, MAIN, SOFT, 5],
  [-0.77, 0.6, 0.15, PAPER, MAIN, 4],
  [0.36, 0.14, 0.2, PAPER, ACCENT, 6],
  [0.05, -0.55, 0.13, PAPER, DEEP, 3],
  [-0.11, 0.55, 0.12, POP],
  [-0.46, -0.23, 0.12, ACCENT],
  [0.37, 0.13, 0.09, MAIN],
  [-0.05, -0.02, 0.07, PAPER],
]

/** The drops that fall in rhythm at the beginning, before the combs come. */
const RAIN: Drop[] = [
  [-0.62, 0.42, 0.19, PAPER, MAIN, 4],
  [0.66, -0.46, 0.22, MAIN],
  [0.02, 0.02, 0.26, DEEP, PAPER, 6],
  [-0.76, -0.55, 0.18, SOFT, MAIN, 4],
  [0.7, 0.62, 0.19, ACCENT],
  [0.34, -0.1, 0.13, MAIN],
  [-0.34, -0.2, 0.14, ACCENT, PAPER, 3],
  [0.01, 0.01, 0.2, MAIN],
  [0.66, -0.47, 0.17, PAPER, ACCENT, 5],
  [-0.62, 0.44, 0.16, MAIN],
  [0.3, 0.66, 0.14, PAPER, DEEP, 4],
  [-0.75, -0.56, 0.13, POP],
  [0.71, 0.61, 0.15, MAIN, PAPER, 5],
  [0.01, 0, 0.13, ACCENT, PAPER, 4],
  [-0.25, 0.8, 0.13, MAIN],
  [0.2, -0.78, 0.13, SOFT],
]

export const SCENES = [
  { name: "Drops", length: 3.2 },
  { name: "Combs", length: 3.2 },
  { name: "Swirls", length: 2.6 },
  { name: "New drops", length: 3 },
]
const LENGTH = 12
const FLOOD = 9
/** How long a drop takes to spread. */
const SPREAD = 1.5

/** Eight numbers for one step of the shader. The first says what kind it is. */
type Step = readonly number[]

interface Bath {
  /** Half of the stage, in units where its whole area is 1. */
  halfWidth: number
  halfHeight: number
}

interface Fall {
  drop: Drop
  seed: number
  from: number
}

const RAINING = RAIN.map((drop, index): Fall => ({
  drop,
  seed: index + 20,
  from: 0.05 + index * 0.13,
}))

/** The last stone has finished growing exactly when the film starts again. */
const FLOODING = STONES.map((drop, index): Fall => ({
  drop,
  seed: index,
  from: FLOOD + (index / (STONES.length - 1)) * (LENGTH - FLOOD - SPREAD),
}))

function dropStep(
  { drop, seed, from }: Fall,
  time: number,
  { halfWidth, halfHeight }: Bath
): Step {
  const [x, y, radius, ink, second = ink, rings = 1] = drop
  const size = radius * between(time, from, from + SPREAD, ease.out)
  const ring = (radius * radius) / rings
  return [0, x * halfWidth, y * halfHeight, size, ink, seed, second, ring]
}

interface Comb {
  from: number
  to: number
  /** The way it goes: 0 is to the right, a quarter turn is down. */
  angle: number
  spacing: number
  /** Moves the teeth aside, in shares of their spacing. */
  shift: number
  /** How far it drags the ink along. */
  pull: number
  /** How far the hand sways aside, and how fast. */
  sway?: number
  waves?: number
}

const DOWN = Math.PI / 2
const COMBS: Comb[] = [
  { from: 3.1, to: 4.5, angle: DOWN, spacing: 0.2, shift: 0, pull: 0.22 },
  { from: 3.7, to: 5.1, angle: -DOWN, spacing: 0.2, shift: 0.5, pull: 0.22 },
  { from: 4.7, to: 6.5, angle: 0, spacing: 0.09, shift: 0, pull: 0.15 },
  {
    from: 6.2,
    to: 7.8,
    angle: -DOWN,
    spacing: 0.27,
    shift: 0,
    pull: 0.17,
    sway: 0.035,
    waves: 17,
  },
]

/** The front of a comb is soft, so the ink piles up a little ahead of it. */
export const FRONT = 0.16

/** How far a comb has come, from the middle of the stage. */
function headOf(comb: Comb, time: number, { halfWidth, halfHeight }: Bath) {
  const reach =
    Math.abs(Math.cos(comb.angle)) * halfWidth +
    Math.abs(Math.sin(comb.angle)) * halfHeight +
    FRONT * 1.5
  return (between(time, comb.from, comb.to, ease.soft) * 2 - 1) * reach
}

function combStep(comb: Comb, time: number, bath: Bath): Step {
  const { angle, spacing, shift, pull, sway = 0, waves = 0 } = comb
  return [1, angle, spacing, shift, pull, headOf(comb, time, bath), sway, waves]
}

/** Where a stylus stirs, how far it turns, and how wide that reaches. */
const SWIRLS = [
  { from: 7.1, x: -0.5, y: 0.12, turn: 8, reach: 0.085 },
  { from: 7.45, x: 0.52, y: -0.3, turn: -8, reach: 0.075 },
  { from: 7.8, x: 0.2, y: 0.62, turn: 7, reach: 0.055 },
]
const STIRRING = 1.4

/** Everything that has happened to the bath so far, the oldest first. */
export function stepsAt(time: number, bath: Bath): Step[] {
  const steps = STONES.map((drop, seed) =>
    dropStep({ drop, seed, from: -SPREAD }, time, bath)
  )
  for (const fall of RAINING)
    if (time > fall.from) steps.push(dropStep(fall, time, bath))
  for (const comb of COMBS)
    if (time > comb.from) steps.push(combStep(comb, time, bath))
  for (const { from, x, y, turn, reach } of SWIRLS) {
    if (time <= from) continue
    const angle = turn * between(time, from, from + STIRRING)
    const place = [x * bath.halfWidth, y * bath.halfHeight] as const
    steps.push([2, ...place, angle, reach, 0, 0, 0])
  }
  for (const fall of FLOODING)
    if (time > fall.from) steps.push(dropStep(fall, time, bath))
  return steps
}

export const MOST_RIPPLES = 12

/** The drops that have just hit the water: where, since when, and how large. */
export function ripplesAt(time: number, bath: Bath) {
  return [...RAINING, ...FLOODING]
    .filter(({ from }) => time > from && time < from + SPREAD)
    .slice(-MOST_RIPPLES)
    .map(({ drop: [x, y, radius], from }) => [
      x * bath.halfWidth,
      y * bath.halfHeight,
      (time - from) / SPREAD,
      radius,
    ])
}

/** The styluses that stir right now: where, and how much of them is there. */
export function stylusesAt(time: number, bath: Bath) {
  return SWIRLS.filter(({ from }) => time > from && time < from + STIRRING).map(
    ({ from, x, y, turn, reach }) => {
      const angle = turn * between(time, from, from + STIRRING)
      return [
        x * bath.halfWidth + Math.cos(angle) * reach * 0.6,
        y * bath.halfHeight + Math.sin(angle) * reach * 0.6,
        during(time, from, from + STIRRING - 0.25, 0.25),
      ]
    }
  )
}

/** The combs that are in the water, with eight numbers each. */
export function teethAt(time: number, bath: Bath) {
  return COMBS.filter(({ from, to }) => time > from && time < to).map(
    (comb) => [
      comb.angle,
      comb.spacing,
      comb.shift,
      headOf(comb, time, bath),
      during(time, comb.from + 0.1, comb.to - 0.4, 0.3),
      comb.sway ?? 0,
      comb.waves ?? 0,
      0,
    ]
  )
}
