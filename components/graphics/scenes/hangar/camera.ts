import { clamp } from "../../film/stage"

/** A place in the hall, in meters: to the right of the middle, into the hall, above the floor. */
export interface Place {
  side: number
  depth: number
  height: number
}

/** Where Blender's camera stood, and its lens: 21.5 mm on a sensor 36 mm wide. */
export const EYE: Place = { side: 0.9, depth: 0, height: 1.66 }
const LENS = 21.5 / 36
const TURN = (-0.8 * Math.PI) / 180
/** The lens sits a little below the middle, so the picture holds more of the roof. */
const RISE = 0.045
/** Width by height of the plates. */
export const SHAPE = 1.6

/** What stands in the hall, for effects that start or end there. */
export const RELAY: Place = { side: -2.6, depth: 17, height: 1.9 }
export const GATE: Place = { side: 0, depth: 50, height: 6 }

export interface Seen {
  /** In the plates, from 0 to 1 both ways. */
  u: number
  v: number
  /** How many widths of the picture a meter takes at that distance. */
  scale: number
  /** Meters ahead of the camera. */
  ahead: number
}

export function project({ side, depth, height }: Place): Seen {
  const [x, y] = [side - EYE.side, depth - EYE.depth]
  const ahead = Math.max(0.3, x * Math.sin(-TURN) + y * Math.cos(TURN))
  const aside = x * Math.cos(TURN) + y * Math.sin(TURN)
  const scale = LENS / ahead
  return {
    u: 0.5 + aside * scale,
    v: 0.5 + (RISE - (height - EYE.height) * scale) * SHAPE,
    scale,
    ahead,
  }
}

/** The part of the plates that fills a stage: left, top, width, height. */
export type View = [left: number, top: number, wide: number, tall: number]

/** Kept free around the view, so it can follow the eyes and shake. */
const MARGIN = 0.055
/** How far a narrow stage turns the head, in widths of the plates. */
const PAN = 0.17

/**
 * A stage of any shape shows the middle of the picture. A narrow one, such as a
 * phone, sees only the gate, so there the view turns with the eyes.
 */
export function viewOf(aspect: number, look: { x: number; y: number }): View {
  const wide = Math.min(1, aspect / SHAPE) * (1 - 2 * MARGIN)
  const tall = (wide * SHAPE) / aspect
  const room = Math.max(0, 0.5 - MARGIN - wide / 2)
  const left =
    0.5 -
    wide / 2 +
    clamp((look.x + 1) / 2) * 2 * Math.min(room, PAN) -
    Math.min(room, PAN)
  // A wide stage loses floor rather than roof and gate.
  const spare = 1 - 2 * MARGIN - tall
  return [
    left,
    MARGIN + spare * 0.4 + look.y * Math.min(spare * 0.2, 0.01),
    wide,
    tall,
  ]
}

/** How much nearer things move than far ones when the head moves, in widths. */
export const PARALLAX = [0.011, 0.007]
/** Things 8 m away stay where they are. */
const STILL = 0.25

/** How far something that far away is moved by the eyes: the same rule as in the shader. */
export const driftOf = (ahead: number, look: { x: number; y: number }) => {
  const near = 2 / Math.max(2, ahead) - STILL
  return [-look.x * PARALLAX[0] * near, -look.y * PARALLAX[1] * near * SHAPE]
}

/** Where a place is on the stage, from 0 to 1 both ways. */
export function onStage(
  place: Place,
  view: View,
  look: { x: number; y: number }
) {
  const seen = project(place)
  const [du, dv] = driftOf(seen.ahead, look)
  return {
    x: (seen.u + du - view[0]) / view[2],
    y: (seen.v + dv - view[1]) / view[3],
    /** The size of a meter as a share of the height of the stage. */
    meter: (seen.scale * SHAPE) / view[3],
    ahead: seen.ahead,
  }
}

/** How many meters away something of this size is, if it looks this large on the stage. */
export const rangeOf = (meters: number, radius: number, aspect: number) =>
  (LENS * SHAPE * meters) / (viewOf(aspect, { x: 0, y: 0 })[3] * radius)
