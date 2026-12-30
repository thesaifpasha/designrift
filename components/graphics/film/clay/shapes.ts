import { TAU, clamp, ease, mix } from "../stage"

/** Rings along a profile, from the foot up, over the lip and down inside. */
export const RINGS = { foot: 14, body: 64, lip: 16, inside: 34 }
export const RING_COUNT = 128

/** How finely the lamps know a silhouette when they cast its shadow. */
export const STEPS = 12

/** A turned object: rings of [radius, height, normal out, normal up] and its silhouette. */
export interface Turned {
  rings: number[]
  silhouette: number[]
  height: number
}

type Curve = (share: number) => [number, number]

/** A line through evenly spaced values, without corners. */
function spline(values: readonly number[], share: number) {
  const last = values.length - 1
  const along = clamp(share) * last
  const index = Math.min(last - 1, Math.floor(along))
  const x = along - index
  const [b, c] = [values[index], values[index + 1]]
  const a = values[index - 1] ?? 2 * b - c
  const d = values[index + 2] ?? 2 * c - b
  return (
    b +
    0.5 *
      x *
      (c - a + x * (2 * a - 5 * b + 4 * c - d + x * (3 * (b - c) + d - a)))
  )
}

/** Points on a curve, each with the direction it faces. */
function sample(curve: Curve, count: number, isLast = false) {
  const rings: number[] = []
  for (let index = 0; index < count; index++) {
    const share = index / (isLast ? count - 1 : count)
    const [radius, height] = curve(share)
    const before = curve(Math.max(0, share - 0.002))
    const after = curve(Math.min(1, share + 0.002))
    const [out, up] = [after[1] - before[1], before[0] - after[0]]
    const size = Math.hypot(out, up) || 1
    rings.push(radius, height, out / size, up / size)
  }
  return rings
}

export interface Form {
  /** Radius at even steps from the foot to the lip. */
  body: readonly number[]
  height: number
  foot: number
  wall: number
}

const FOOT = 0.055

/** A hollow vessel with a turned foot and a round lip. */
export function vessel({ body, height, foot, wall }: Form): Turned {
  const radiusAt = (y: number) => {
    const radius = spline(body, y / height)
    const free = ease.soft(clamp((y - FOOT * 0.7) / (FOOT * 0.8)))
    return mix(foot, radius, free)
  }
  const top = height - wall / 2
  const facing = (y: number) => {
    const slope = (radiusAt(y + 0.002) - radiusAt(y - 0.002)) / 0.004
    const size = Math.hypot(1, slope)
    return [1 / size, -slope / size]
  }
  const [out, up] = facing(top)
  const start = Math.atan2(up, out)
  const middle = [radiusAt(top) - (out * wall) / 2, top - (up * wall) / 2]
  const ground = FOOT + wall
  const cap = Math.min(0.3, height * 0.3)

  const rings = [
    ...sample((x) => [radiusAt(x * 0.11), x * 0.11], RINGS.foot),
    ...sample((x) => {
      const y = mix(0.11, top, x)
      return [radiusAt(y), y]
    }, RINGS.body),
    ...sample((x) => {
      const angle = start + (x * TAU) / 2
      return [
        middle[0] + (Math.cos(angle) * wall) / 2,
        middle[1] + (Math.sin(angle) * wall) / 2,
      ]
    }, RINGS.lip),
    ...sample(
      (x) => {
        const inner = middle[1] - (up * wall) / 2
        const y = ground + (inner - ground) * (1 - x) ** 2
        const [away] = facing(y)
        const closing = 1 - clamp((y - ground) / cap)
        return [
          (radiusAt(y) - wall / away) * Math.sqrt(1 - closing * closing),
          y,
        ]
      },
      RINGS.inside,
      true
    ),
  ]
  return {
    rings,
    height,
    silhouette: Array.from({ length: STEPS }, (_, index) =>
      spline(body, index / (STEPS - 1))
    ),
  }
}

/** A solid stand from its corners, all of them slightly rounded. */
export function stand(
  corners: [radius: number, height: number][],
  round: number
): Turned {
  const rings: number[] = []
  corners.forEach(([radius, height], index) => {
    const before = corners[index - 1]
    const after = corners[index + 1]
    if (!before || !after) {
      const other = before ?? after
      const sign = before ? 1 : -1
      const [out, up] = [(height - other[1]) * sign, (other[0] - radius) * sign]
      const size = Math.hypot(out, up)
      rings.push(radius, height, out / size, up / size)
      return
    }
    const direction = (from: number[], to: number[]) => {
      const size = Math.hypot(to[0] - from[0], to[1] - from[1])
      return [(to[0] - from[0]) / size, (to[1] - from[1]) / size]
    }
    const [inX, inY] = direction(before, [radius, height])
    const [outX, outY] = direction([radius, height], after)
    const turn = Math.sign(inX * outY - inY * outX)
    // All corners are square, so the center lies one radius along both sides.
    const center = [
      radius - inX * round + outX * round,
      height - inY * round + outY * round,
    ]
    for (let step = 0; step <= 10; step++) {
      const angle = (step / 10) * (TAU / 4)
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
      const out = inY * cos + outY * sin
      const up = -(inX * cos + outX * sin)
      rings.push(
        center[0] + turn * out * round,
        center[1] + turn * up * round,
        out,
        up
      )
    }
  })
  const last = rings.slice(-4)
  while (rings.length < RING_COUNT * 4) rings.push(...last)

  return {
    rings,
    height: corners.at(-1)![1],
    silhouette: Array<number>(STEPS).fill(corners.at(-2)![0]),
  }
}

/** What the wheel makes, one after the other. */
export const FORMS = {
  bowl: {
    body: [0.3, 0.47, 0.6, 0.7, 0.775, 0.83, 0.872, 0.905, 0.93, 0.948, 0.965],
    height: 0.82,
    foot: 0.33,
    wall: 0.05,
  },
  vase: {
    body: [0.31, 0.43, 0.54, 0.625, 0.68, 0.7, 0.68, 0.6, 0.445, 0.31, 0.35],
    height: 1.5,
    foot: 0.31,
    wall: 0.05,
  },
  bottle: {
    body: [
      0.32, 0.42, 0.475, 0.49, 0.465, 0.395, 0.285, 0.175, 0.118, 0.105, 0.15,
    ],
    height: 1.86,
    foot: 0.3,
    wall: 0.045,
  },
  cup: {
    body: [
      0.36, 0.475, 0.53, 0.55, 0.553, 0.548, 0.542, 0.54, 0.543, 0.55, 0.562,
    ],
    height: 1.02,
    foot: 0.34,
    wall: 0.05,
  },
} satisfies Record<string, Form>

/** On the way from one form to the next, as if two hands went up along the wall. */
export function pulled(from: Form, to: Form, share: number): Form {
  const whole = ease.soft(share)
  const hands = share * 1.3 - 0.15
  return {
    height: mix(from.height, to.height, whole),
    foot: mix(from.foot, to.foot, whole),
    wall: mix(from.wall, to.wall, whole),
    body: from.body.map((radius, index) => {
      const v = index / (from.body.length - 1)
      // The wall follows the hands, so the foot is done before the lip.
      const done = ease.soft(clamp(share * 1.35 - v * 0.35))
      const grip = Math.exp(-(((v - hands) / 0.16) ** 2))
      const press = 1 - 0.1 * grip * Math.sin((share * TAU) / 2) ** 2
      return mix(radius, to.body[index], done) * press
    }),
  }
}
