import { paint } from "../../film/gl"
import { between, clamp, type Stage } from "../../film/stage"
import type { Scene, Spot } from "../scene"

import { backdrop } from "./backdrop"
import {
  EYE,
  PARALLAX,
  RELAY,
  SHAPE,
  onStage,
  project,
  rangeOf,
  viewOf,
} from "./camera"
import { react, type Kind, type Name } from "./events"
import {
  ARRIVAL,
  DRONES,
  MANNERS,
  chargeOf,
  placeOf,
  type DroneName,
} from "./flight"
import { Hall, cooling } from "./hall"
import { lightsOf, scaled } from "./lights"
import { CANNON, DOOR, TIP, load, type Plates } from "./plates"
import { sparks } from "./sparks"
import { cannon, drones } from "./sprites"

/** The Earth stands 7.4 degrees above the hills, a little left of the middle. */
const EARTH = project({ side: -165, depth: 2970, height: 390 })
const EARTH_AT = [EARTH.u, EARTH.v, 0.0183, 0.0183 * SHAPE]
/** Seconds a burst is seen, and a scan needs to cross the hall. */
const BURST = 0.75
const SCAN = 1.5
const LENGTH = 240
/** The far ones first, so the near ones cover them. */
const ORDER: DroneName[] = ["charlie", "bravo", "alpha"]

/** How far away a drone or the relay is, from its spot on a stage of that shape. */
export const metersTo = (name: Name, spot: Spot, aspect: number) =>
  rangeOf(name === "relay" ? 1.3 : MANNERS[name].body, spot.radius, aspect)

let loading: Promise<Plates> | undefined

/**
 * The hangar of a moon base, seen from where we stand, with three drones in it
 * and our cannon in front. The game tells what happens, and the scene shows it.
 */
export async function open(): Promise<Scene<Kind, Name>> {
  const plates = await (loading ??= load())
  const hall = new Hall()
  const { effects, flights, look, aim, then } = hall
  const where: number[] = Array(12).fill(0)
  const state: number[] = Array(12).fill(0)
  let last = 0
  const narrowOf = (aspect: number) => clamp((1.3 - aspect) / 0.7)
  const tip = (box: number[], move: number[]) => ({
    x: box[0] + ((TIP[0] - CANNON[0]) / CANNON[2]) * box[2] + move[0],
    y: box[1] + ((TIP[1] - CANNON[1]) / CANNON[3]) * box[3] + move[1],
  })

  /** Seconds since the last picture. At its end the film starts over, not the hall. */
  const since = (time: number) => {
    const ahead = (time - last + LENGTH) % LENGTH
    return ahead > LENGTH / 2 ? ahead - LENGTH : ahead
  }

  function draw(stage: Stage, time: number) {
    const passed = since(time)
    last = time
    hall.clock += passed
    const { clock } = hall
    const ease = 1 - Math.exp(-Math.abs(passed) * 7)
    look.x += (aim.x - look.x) * ease
    look.y += (aim.y - look.y) * ease
    hall.heat *= cooling(passed)
    const aspect = stage.width / stage.height
    const view = viewOf(aspect, look)
    const rest = viewOf(aspect, { x: 0, y: 0 })
    // A shot kicks the view up, a hit shakes it.
    const kick = Math.exp(-(clock - then.shot) * 20)
    const shake = Math.exp(-(clock - then.hurt) * 5) * 0.006
    view[0] += shake * Math.sin(clock * 71)
    view[1] += shake * Math.cos(clock * 57) - kick * 0.0035
    const closed = hall.closedAt(clock)
    const nova = Math.exp(-(clock - then.nova) * 2.2)
    const lights = lightsOf(stage.palette, {
      time: clock,
      relay: hall.relay,
      closed,
      surge: nova,
    })
    hall.lights = lights
    const flash =
      (kick * 1.3 + nova * 2.5 + Math.exp(-(clock - then.struck) * 9) * 0.5) *
      lights.glare
    const shift = [look.x * PARALLAX[0], look.y * PARALLAX[1] * SHAPE]
    const scanned = clock - then.scan
    const shared = { view, shift, closed, flash, time: clock % 600 }

    ORDER.forEach((name, index) => {
      const flight = flights[name]
      const burst = (clock - flight.until) / BURST
      const at = placeOf(
        name,
        flight,
        Math.min(clock, flight.until),
        narrowOf(aspect)
      )
      const seen = onStage(at, view, look)
      const size = burst > 1 ? 0 : (MANNERS[name].frame / 2) * seen.meter
      const far = Math.hypot(
        at.side - EYE.side,
        at.depth,
        at.height - EYE.height
      )
      where.splice(index * 4, 4, seen.x, seen.y, size, far)
      const hit =
        Math.exp(-(clock - flight.hit) * 14) + chargeOf(flight, clock) * 0.12
      state.splice(
        index * 4,
        4,
        DRONES.indexOf(name),
        hit,
        clamp(burst),
        at.roll
      )
    })

    const wide = CANNON[2] / rest[2]
    // Low and to the right, so the numbers of the HUD stay free.
    const fit = Math.min(0.94, 0.66 / wide)
    const tall = (CANNON[3] / rest[3]) * fit
    const box = [1.1 - wide * fit, 1.13 - tall, wide * fit, tall]
    const dip = Math.sin(
      between(clock, then.reload, then.reload + 1.3) * Math.PI
    )
    const move = [
      look.x * 0.022 + 0.004 * Math.sin(clock * 1.1) + kick * 0.012,
      look.y * 0.016 + 0.005 * Math.sin(clock * 1.7) + kick * 0.02 + dip * 0.2,
      kick * 0.03 + dip * 0.35,
      1 + kick * 0.03,
    ]
    hall.muzzle = tip(box, move)

    paint(stage, () => {
      backdrop.draw({
        ...plates,
        ...scaled(lights, "hall"),
        ...shared,
        doorAt: DOOR,
        earthAt: EARTH_AT,
        pulse: scanned < SCAN ? 2 + (scanned / SCAN) * 62 : 0,
      })
      drones.draw(
        {
          ...scaled(lights, "drones"),
          ...shared,
          atlas: plates.drones,
          masks: plates.masks,
          where,
          state,
          paintA: lights.paintFoe,
        },
        { count: 6, instances: 3, blend: true }
      )
      cannon.draw(
        {
          ...scaled(lights, "cannon"),
          ...shared,
          atlas: plates.cannon,
          box,
          move,
          heat: Math.min(1.4, hall.heat),
        },
        { count: 6, blend: true }
      )
      const count = effects.fill(clock, view, look, aspect)
      const { at, how, tint } = effects
      if (count)
        sparks.draw(
          { at, how, tint, glare: lights.glare },
          { count: 6, instances: count, blend: true }
        )
    })
  }

  function spots({ width, height }: { width: number; height: number }) {
    const aspect = width / height
    const view = viewOf(aspect, look)
    const { clock } = hall
    const found: Partial<Record<Name, Spot>> = {}
    for (const name of DRONES) {
      const flight = flights[name]
      if (!hall.isThere(name) || clock < flight.since + ARRIVAL * 0.6) continue
      const seen = onStage(
        placeOf(name, flight, clock, narrowOf(aspect)),
        view,
        look
      )
      found[name] = {
        x: seen.x,
        y: seen.y,
        radius: MANNERS[name].body * seen.meter,
      }
    }
    const seen = onStage(RELAY, view, look)
    found.relay = { x: seen.x, y: seen.y, radius: 1.3 * seen.meter }
    return found
  }

  return {
    scenes: [{ name: "Hold", length: LENGTH }],
    still: 1,
    draw,
    spots,
    react: (kind, time, blow) =>
      react(hall, kind, hall.clock + since(time), blow),
    look: (x, y) =>
      Object.assign(aim, {
        x: clamp((x + 1) / 2) * 2 - 1,
        y: clamp((y + 1) / 2) * 2 - 1,
      }),
  }
}
