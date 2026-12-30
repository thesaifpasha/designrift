import { clamp } from "../../film/stage"
import type { Blow } from "../scene"

import { EYE, GATE, RELAY, type Place } from "./camera"
import { DRONES, dodge, freshFlight, placeOf, type DroneName } from "./flight"
import { cooling, type Hall } from "./hall"
import { SPARK } from "./sparks"

/** What the game can tell the hall. */
export type Kind =
  | "shot"
  | "hit"
  | "burst"
  | "spawn"
  | "dodge"
  | "charge"
  | "stagger"
  | "bolt"
  | "hurt"
  | "scan"
  | "arc"
  | "nova"
  | "reload"
  | "relay"
  | "close"
  | "open"
export type Name = DroneName | "relay"

/** Something happened in the game. The hall remembers when, and lights fly. */
export function react(
  hall: Hall,
  kind: Kind,
  /** On the clock of the hall. */
  clock: number,
  blow: Blow & { target?: Name } = {}
) {
  const { effects, flights, then, muzzle } = hall
  const flight =
    blow.target && blow.target !== "relay" ? flights[blow.target] : undefined
  const name = blow.target as DroneName
  const here = () => placeOf(name, flight!, Math.min(clock, flight!.until), 0)
  const color = (key: "cFlash" | "cEye" | "scan" | "cRelay") =>
    hall.lights?.[key] ?? [1, 1, 1]
  if (kind === "shot") {
    then.shot = clock
    hall.heat += 0.34 * cooling(hall.clock - clock)
    effects.shot(
      clock,
      muzzle,
      blow.at ?? { x: 0.5, y: 0.5 },
      color("cFlash"),
      blow.power === 1
    )
  } else if (kind === "hit" && flight) {
    flight.hit = clock
    effects.add({
      kind: SPARK.burst,
      at: clock + 0.04,
      length: 0.28,
      from: blow.at ?? here,
      size: blow.at ? 0.06 : 0.9,
      color: color("cFlash"),
      power: 1.6,
    })
  } else if (kind === "burst" && flight) {
    const at = here()
    flight.until = clock
    then.struck = clock
    effects.add({
      kind: SPARK.burst,
      at: clock,
      length: 0.7,
      from: () => at,
      size: 3.4,
      color: color("cEye"),
      power: 2.6,
    })
    effects.add({
      kind: SPARK.orb,
      at: clock,
      length: 0.3,
      from: () => at,
      size: 2.6,
      color: color("cFlash"),
      power: 2.2,
    })
  } else if (kind === "spawn" && flight) {
    Object.assign(flight, freshFlight(clock))
  } else if (kind === "dodge" && flight) {
    dodge(flight, clock, blow.power ?? 0.3)
  } else if (kind === "charge" && flight) {
    flight.charge = { at: clock, length: blow.power ?? 1.4 }
  } else if (kind === "stagger" && flight) {
    // It lets go of its shot and falls back from as far as it had come.
    const { at, length } = flight.charge
    const share = (clock - at) / length
    const near = clamp(Math.min(share * 1.6, (1.45 - share) * 3))
    flight.charge.at = clock - (1.45 - near / 3) * length
  } else if (kind === "bolt" && flight) {
    const from = here()
    const atRelay = (blow.power ?? 0) > 0.5
    const to: Place = atRelay
      ? RELAY
      : { side: EYE.side + 0.15, depth: 0.9, height: EYE.height - 0.25 }
    effects.add({
      kind: SPARK.orb,
      at: clock,
      length: atRelay ? 0.45 : 0.5,
      from: () => from,
      to: () => to,
      size: 0.5,
      color: color("cEye"),
      power: 2.4,
    })
  } else if (kind === "hurt") {
    then.hurt = clock
  } else if (kind === "relay") {
    hall.relay = blow.power ?? 1
    then.struck = clock
    effects.add({
      kind: SPARK.burst,
      at: clock,
      length: 0.4,
      from: () => RELAY,
      size: 1.6,
      color: color("cEye"),
      power: 1.5,
    })
  } else if (kind === "scan") {
    then.scan = clock
  } else if (kind === "arc") {
    for (const drone of DRONES) {
      if (!hall.isThere(drone)) continue
      const to = () =>
        placeOf(drone, flights[drone], Math.min(clock, flights[drone].until), 0)
      effects.add({
        kind: SPARK.arc,
        at: clock,
        length: 0.42,
        from: muzzle,
        to,
        size: 0.018,
        color: color("scan"),
        power: 2.6,
      })
    }
    then.shot = clock
  } else if (kind === "nova") {
    then.nova = clock
    then.scan = clock
    effects.add({
      kind: SPARK.orb,
      at: clock,
      length: 0.6,
      from: () => GATE,
      size: 26,
      color: color("cFlash"),
      power: 2,
    })
  } else if (kind === "reload") {
    then.reload = clock
  } else if (kind === "close" || kind === "open") {
    const now = hall.closedAt(clock)
    Object.assign(hall.gate, {
      from: now,
      to: kind === "close" ? 1 : 0,
      at: clock,
    })
  }
}
