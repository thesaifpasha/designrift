import type { Blow } from "../scene"

import { ASPECT, AT } from "./render"

/**
 * What can happen in the pass. The mage casts a spell that flies and wounds, or
 * the great one that comes down from the sky. Hollowtusk winds up, and then he
 * either slams or is staggered out of it. He roars between phases, falls to dust
 * at the end and rises again for the next fight.
 */
export type Kind =
  | "cast"
  | "wound"
  | "great"
  | "windup"
  | "stagger"
  | "slam"
  | "roar"
  | "fall"
  | "rise"

export type Name = "skull" | "core"

export type Log = Partial<
  Record<Kind, { time: number; blow: Blow & { target?: Name } }>
>

/** Seconds a spell needs from the mage to the skeleton. */
export const FLIGHT = 0.24
/** Seconds until all bones are dust, and until they are back. */
const FALL = 2.6
const RISE = 2.4

/** What never happened was this many seconds ago. The shader wants real numbers. */
const LONG_AGO = 1e4

const fade = (age: number, rate: number) => Math.exp(-age * rate)

/** How much of the skeleton has turned to dust, from 0 to 1. */
export function dustOf(log: Log, time: number) {
  const fallen = log.fall ? time - log.fall.time : -1
  const risen = log.rise ? time - log.rise.time : -1
  const isDown = fallen >= 0 && (risen < 0 || fallen < risen)
  if (isDown) return Math.min(1, fallen / FALL)
  return risen >= 0 ? Math.max(0, 1 - risen / RISE) : 0
}

/**
 * Everything that moves because of what happened, as numbers for the shader.
 * `goal` is where the last spell lands, in the render.
 */
export function movesOf(log: Log, time: number, goal: number[]) {
  const since = (kind: Kind) => {
    const age = log[kind] ? time - log[kind].time : -1
    return age < 0 ? LONG_AGO : age
  }
  const power = (kind: Kind) => log[kind]?.blow.power ?? 1
  const [cast, wound, great, windup] = [
    since("cast"),
    since("wound"),
    since("great"),
    since("windup"),
  ]
  const [stagger, slam, roar] = [since("stagger"), since("slam"), since("roar")]
  const dust = dustOf(log, time)

  // He rears up for as long as nothing ended it.
  const isWinding = windup < Math.min(stagger, slam, since("fall"))
  const lift = isWinding ? 1 - Math.exp(-windup / 0.8) : 0
  const hit = fade(wound, 11) * power("wound")
  const shake =
    hit * 0.004 + fade(roar, 3) * 0.003 + fade(great, 4) * 0.006 + lift * 0.0006
  // A sweep of the tusks is a slam with little behind it.
  const weight = power("slam")
  const drop = fade(slam, 4.5) * weight
  const reel = fade(stagger, 3.5)

  const flicker = 1 + 0.12 * Math.sin(time * 2.3) + 0.07 * Math.sin(time * 5.3)
  const dying = log.fall && dust > 0 ? fade(since("fall"), 3) * 3 : 0
  const core =
    (flicker + lift * 1.1 + fade(roar, 1.6) * 1.6 - reel * 0.5 + hit * 0.4) *
      (1 - dust) ** 2 +
    dying

  const landed = cast - FLIGHT
  const spell =
    fade(cast, 7) * 0.5 +
    (landed >= 0 ? fade(landed, 6) * 1.5 * power("cast") : 0) +
    fade(great, 1.8) * Math.min(1, great / 0.1) * 3

  // The newest shock: his roar, or the ground when he slams.
  const [skullX, skullY] = AT.skull
  const ring =
    slam < roar
      ? [skullX * ASPECT, 0.74, slam * 1.3, fade(slam, 2.4) * 1.3 * weight]
      : [skullX * ASPECT, skullY, roar * 0.95, fade(roar, 2.2)]

  return {
    core,
    spell,
    body: [
      Math.sin(time * 83) * shake,
      Math.cos(time * 67) * shake,
      0.012 * Math.sin(time * 1.15) + lift * 0.01,
      dust,
    ],
    nod: [
      Math.sin(time * 0.5) * 0.0016 +
        lift * 0.003 +
        reel * 0.014 * Math.cos(stagger * 14) -
        hit * 0.002,
      Math.sin(time * 0.8) * 0.002 -
        lift * 0.017 +
        drop * 0.026 +
        reel * 0.008 -
        hit * 0.003,
      0,
      fade(slam, 7) * 0.012 * weight * Math.cos(slam * 38) +
        fade(great, 6) * 0.004 * Math.cos(great * 50),
    ],
    ring,
    bolt: [
      ...goal,
      cast / FLIGHT,
      cast < FLIGHT + 0.7 ? 0.6 + 0.4 * power("cast") : 0,
    ],
    beam: [
      AT.core[0] * ASPECT,
      AT.core[1],
      fade(great, 2.4) * Math.min(1, great / 0.08) * 2.4,
      0.018 + 0.03 * fade(great, 5),
    ],
    heat: [
      core,
      core * (1 + lift * 1.5),
      fade(slam, 1.6) * weight,
      fade(roar, 1) * 1.5 + fade(slam, 1.2) * weight,
    ],
  }
}
