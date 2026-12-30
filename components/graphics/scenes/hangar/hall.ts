import { between } from "../../film/stage"

import { Effects } from "./effects"
import { DRONES, freshFlight, type DroneName, type Flight } from "./flight"
import type { Lights } from "./lights"

/** Seconds the gate needs. */
const GATE_RUN = 3.2

/** What is left of the heat of the cannon after so many seconds. */
export const cooling = (seconds: number) => Math.exp(-Math.abs(seconds) * 0.9)

/**
 * What is going on in the hall: the clock, where we look, where the drones are,
 * and when the last shot, hit or scan was. The game changes it, the picture reads it.
 */
export class Hall {
  readonly effects = new Effects()
  readonly flights = Object.fromEntries(
    DRONES.map((name) => [name, freshFlight()])
  ) as Record<DroneName, Flight>
  clock = 0
  /** Where the eyes are, and where they are going. */
  readonly look = { x: 0, y: 0 }
  readonly aim = { x: 0, y: 0 }
  /** When things last happened. */
  readonly then = {
    shot: -100,
    hurt: -100,
    scan: -100,
    nova: -100,
    reload: -100,
    struck: -100,
  }
  readonly gate = { from: 0, to: 0, at: -100 }
  /** The health of the relay from 0 to 1, and how hot the cannon is. */
  relay = 1
  heat = 0
  /** The lights of the last picture, for the color of sparks. */
  lights?: Lights
  /** The tip of the cannon on the stage. */
  muzzle = { x: 0.62, y: 0.72 }

  /** How far the gate is closed, from 0 to 1. */
  closedAt(time: number) {
    const { from, to, at } = this.gate
    return from + (to - from) * between(time, at, at + GATE_RUN)
  }

  isThere(name: DroneName) {
    return this.clock < this.flights[name].until
  }
}
