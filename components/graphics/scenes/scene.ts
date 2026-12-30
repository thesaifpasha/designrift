import type { Reel } from "../film/reel"
import type { Point } from "../film/stage"

/** A place in the picture, for a mark or a target on top of it. */
export interface Spot extends Point {
  /** As a share of the height of the stage. `x` and `y` go from 0 to 1. */
  radius: number
}

/** How something in the game shows in the scene. */
export interface Blow {
  /** Where it lands, from 0 to 1. */
  at?: Point
  /** The color of its light, a token or a step such as "highlight" or "primary-9". */
  token?: string
  /** From 0 to 1. */
  power?: number
}

/**
 * A place to play in. It is drawn like a film, from a time and a palette, but it
 * also answers: a spell lights it up, a hit shakes it, and the view follows the
 * player. `Kind` lists what can happen in it, `Name` what is in it.
 */
export interface Scene<
  Kind extends string = string,
  Name extends string = string,
> extends Reel {
  /** Where everything is right now. What isn't there at the moment is missing. */
  spots: (
    stage: { width: number; height: number },
    time: number
  ) => Partial<Record<Name, Spot>>
  react: (kind: Kind, time: number, blow?: Blow & { target?: Name }) => void
  /** Where the player looks, from -1 to 1 both ways. The view follows softly. */
  look: (x: number, y: number) => void
}
