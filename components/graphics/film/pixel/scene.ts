/** Seconds until everything is back where it started. */
export const LOOP = 12

/** Drawings per second for everything that moves by itself. */
export const DRAWINGS = 12

/** Where things are, in pixels of the small picture. */
export interface Layout {
  width: number
  height: number
  horizon: number
  /** The top of the rails. */
  ground: number
  /** The front end of the train. */
  front: number
  moon: { x: number; y: number; radius: number }
}

export interface Moment {
  layout: Layout
  dark: boolean
  time: number
  /** The number of the drawing, for everything that moves by itself. */
  frame: number
}

export function layoutOf(width: number, height: number): Layout {
  const extra = height - 144
  const ground = height - 33 - Math.round(extra * (extra > 0 ? 0.33 : 0.2))
  const horizon = ground - 58 - Math.round(Math.max(0, extra) * 0.12)
  const front = Math.round(Math.min(width * 0.5 + 72, width * 0.86))
  const radius = horizon < 56 ? 18 : 25
  return {
    width,
    height,
    horizon,
    ground,
    front,
    moon: {
      x: front - 21,
      y: Math.max(radius + 5, Math.round(horizon * 0.52)),
      radius,
    },
  }
}

/** How far something has moved that goes around a whole number of times. */
export const traveled = (time: number, length: number, rounds = 1) =>
  Math.floor((time / LOOP) * length * rounds)
