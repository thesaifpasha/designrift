import type { Point } from "./stage"

/** A smooth way through a few points that can be walked at an even pace. */
export interface Track {
  length: number
  /** How far along each of the points lies. */
  marks: number[]
  at: (distance: number) => Point
}

const PIECES = 40

export function createTrack(points: [x: number, y: number][]): Track {
  const samples: (Point & { distance: number })[] = []
  const marks = [0]
  let distance = 0
  for (let index = 0; index < points.length - 1; index++) {
    // Catmull-Rom: every piece leaves a point the way the last one arrived.
    const [a, b, c, d] = [-1, 0, 1, 2].map(
      (step) => points[Math.min(points.length - 1, Math.max(0, index + step))]
    )
    for (let piece = index === 0 ? 0 : 1; piece <= PIECES; piece++) {
      const t = piece / PIECES
      const [x, y] = [0, 1].map(
        (axis) =>
          0.5 *
          (2 * b[axis] +
            (c[axis] - a[axis]) * t +
            (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t * t +
            (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t * t * t)
      )
      const last = samples.at(-1)
      if (last) distance += Math.hypot(x - last.x, y - last.y)
      samples.push({ x, y, distance })
    }
    marks.push(distance)
  }

  return {
    length: distance,
    marks,
    at(wanted) {
      let low = 0
      let high = samples.length - 1
      while (high - low > 1) {
        const middle = (low + high) >> 1
        if (samples[middle].distance <= wanted) low = middle
        else high = middle
      }
      const [from, to] = [samples[low], samples[high]]
      // Before the first point and after the last one it simply goes straight on.
      const share =
        (wanted - from.distance) / (to.distance - from.distance || 1)
      return {
        x: from.x + (to.x - from.x) * share,
        y: from.y + (to.y - from.y) * share,
      }
    },
  }
}
