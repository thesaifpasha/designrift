import { TAU, between, clamp, ease, mix } from "../../film/stage"

import type { Place } from "./camera"

export const DRONES = ["alpha", "bravo", "charlie"] as const
export type DroneName = (typeof DRONES)[number]

/** How a kind of drone flies. Lengths in meters, times in seconds. */
interface Manner {
  home: Place
  /** How far it strays from home on patrol: aside, in depth, up and down. */
  reach: [number, number, number]
  /** Seconds for one round of its patrol. */
  round: number
  /** Meters across, as it was rendered: what one side of its picture shows. */
  frame: number
  /** The radius to aim at, in meters. */
  body: number
}

/** A wasp, a shielded eye and a needle. */
export const MANNERS: Record<DroneName, Manner> = {
  alpha: {
    home: { side: -3.6, depth: 15, height: 3.5 },
    reach: [4.2, 3, 1.1],
    round: 7,
    frame: 2.4,
    body: 0.62,
  },
  bravo: {
    home: { side: 2.4, depth: 21, height: 4.3 },
    reach: [3.4, 3.5, 0.8],
    round: 11,
    frame: 2.4,
    body: 0.85,
  },
  charlie: {
    home: { side: 0.6, depth: 30, height: 6.2 },
    reach: [6.5, 4, 1.2],
    round: 15,
    frame: 2.9,
    body: 0.8,
  },
}

/** What happened to a drone, as moments on the clock of the scene. */
export interface Flight {
  /** When it came in through the gate. */
  since: number
  /** When it burst, or never. */
  until: number
  /** A step aside to dodge: from where to where, and when. */
  aside: { from: [number, number]; to: [number, number]; at: number }
  /** When it began to come at us, and for how long. */
  charge: { at: number; length: number }
  hit: number
}

export const freshFlight = (since = -100): Flight => ({
  since,
  until: Infinity,
  aside: { from: [0, 0], to: [0, 0], at: -100 },
  charge: { at: -100, length: 1 },
  hit: -100,
})

/** Seconds a drone needs from the gate to its place. */
export const ARRIVAL = 1.8
const DODGE = 0.42

const asideOf = ({ aside }: Flight, time: number) => {
  const share = between(time, aside.at, aside.at + DODGE, ease.out)
  return [
    mix(aside.from[0], aside.to[0], share),
    mix(aside.from[1], aside.to[1], share),
  ]
}

/** Steps aside from where it is right now. */
export function dodge(flight: Flight, time: number, seed: number) {
  const now = asideOf(flight, time) as [number, number]
  const angle = seed * TAU
  // Never twice to the same side, and not out of the picture.
  const side = now[0] > 0 ? -1 : 1
  flight.aside = {
    from: now,
    to: [side * (1.6 + 1.6 * Math.abs(Math.cos(angle))), 0.9 * Math.sin(angle)],
    at: time,
  }
}

/** How much of a charge has built up, from 0 to 1, and 0 again once it has fired. */
export const chargeOf = ({ charge }: Flight, time: number) => {
  const share = (time - charge.at) / charge.length
  return share < 0 || share > 1 ? 0 : share
}

/** Where a drone is at a moment. `narrow` pulls it in on a narrow stage, from 0 to 1. */
export function placeOf(
  name: DroneName,
  flight: Flight,
  time: number,
  narrow: number
): Place & { roll: number } {
  const { home, reach, round } = MANNERS[name]
  const turn = (time / round) * TAU + DRONES.indexOf(name) * 2.1
  const wide = mix(1, 0.5, narrow)
  const [dx, dz] = asideOf(flight, time)
  // Patrol: a loose figure of eight that never quite repeats.
  let side = home.side * wide + (Math.sin(turn) * reach[0] + dx) * wide
  let depth = home.depth + Math.sin(turn * 0.63 + 1) * reach[1]
  let height =
    home.height +
    Math.sin(turn * 1.7) * reach[2] +
    dz +
    0.12 * Math.sin(time * 2.3 + turn)
  // Coming at us: forward and down to the height of our eyes, then back.
  const charge = (time - flight.charge.at) / flight.charge.length
  const near = clamp(Math.min(charge * 1.6, (1.45 - charge) * 3))
  const pull = ease.inOut(near) * 0.55
  depth = mix(depth, 9, pull)
  side = mix(side, side * 0.5, pull)
  height = mix(height, 2.6, pull)
  // Arriving: from the middle of the gate, high up.
  const arrived = between(time, flight.since, flight.since + ARRIVAL, ease.out)
  side = mix(home.side * 0.3, side, arrived)
  depth = mix(58, depth, arrived)
  height = mix(7.5, height, arrived)
  const lean =
    Math.cos(turn) * 0.16 * wide +
    (dx - flight.aside.from[0]) *
      0.1 *
      (1 - between(time, flight.aside.at, flight.aside.at + DODGE * 2))
  return { side, depth, height, roll: lean }
}
