import { TAU, clamp, ease, mix } from "../../film/stage"

import { type Place, type View, onStage } from "./camera"
import { MOST_SPARKS, SPARK } from "./sparks"

type Point = { x: number; y: number }
type Color = readonly number[]

/** Where something is right now: a place in the hall, or a spot on the stage. */
type Anchor = (() => Place) | Point

/** A light that flies or flashes for a moment. */
interface Spark {
  kind: number
  at: number
  length: number
  from: Anchor
  to?: Anchor
  /** In meters for places in the hall, as a share of the height for spots on the stage. */
  size: number
  color: Color
  power: number
  seed: number
}

/** All the lights that are on their way, and how they become uniforms. */
export class Effects {
  #sparks: Spark[] = []
  readonly at: number[] = Array(MOST_SPARKS * 4).fill(0)
  readonly how: number[] = Array(MOST_SPARKS * 4).fill(0)
  readonly tint: number[] = Array(MOST_SPARKS * 4).fill(0)

  add(spark: Omit<Spark, "seed">) {
    if (this.#sparks.length >= MOST_SPARKS) this.#sparks.shift()
    this.#sparks.push({ ...spark, seed: (spark.at * 7.31) % 1 })
  }

  /** The trail of a shot with its flash at the tip of the cannon and where it lands. */
  shot(time: number, from: Point, to: Point, color: Color, hits: boolean) {
    this.add({
      kind: SPARK.trail,
      at: time,
      length: 0.11,
      from,
      to,
      size: 0.012,
      color,
      power: 2.4,
    })
    this.add({
      kind: SPARK.orb,
      at: time,
      length: 0.09,
      from,
      size: 0.11,
      color,
      power: 2.6,
    })
    if (!hits)
      this.add({
        kind: SPARK.burst,
        at: time + 0.05,
        length: 0.22,
        from: to,
        size: 0.035,
        color,
        power: 1.2,
      })
  }

  /** Fills the uniforms and tells how many sparks there are to draw. */
  fill(time: number, view: View, look: Point, aspect: number) {
    this.#sparks = this.#sparks.filter(({ at, length }) => time < at + length)
    let count = 0
    for (const spark of this.#sparks) {
      const life = (time - spark.at) / spark.length
      if (life < 0) continue
      const here = (anchor: Anchor) => {
        if (typeof anchor !== "function") return { ...anchor, meter: 1 }
        return onStage(anchor(), view, look)
      }
      const from = here(spark.from)
      const to = spark.to ? here(spark.to) : from
      const isLine = spark.kind === SPARK.trail || spark.kind === SPARK.arc
      // A ball flies from one end to the other, a line lies between them.
      const share = isLine
        ? 0.5
        : spark.to
          ? ease.in(life) * 0.6 + life * 0.4
          : 0
      const x = mix(from.x, to.x, share)
      const y = mix(from.y, to.y, share)
      const meter = mix(from.meter, to.meter, share)
      const [dx, dy] = [(to.x - from.x) * aspect, to.y - from.y]
      const size = spark.size * meter
      const fade = spark.kind === SPARK.orb && !spark.to ? 1 - life : 1
      const grow =
        spark.kind === SPARK.burst
          ? 1
          : spark.kind === SPARK.orb
            ? 0.6 + 0.4 * life
            : 1
      const [wide, tall] = isLine
        ? [Math.hypot(dx, dy) / 2, size * 4]
        : [size * grow, size * grow]
      const turn = isLine ? Math.atan2(dy, dx) : spark.seed * TAU
      this.at.splice(count * 4, 4, x, y, wide, tall)
      this.how.splice(count * 4, 4, turn, clamp(life), spark.kind, spark.seed)
      this.tint.splice(
        count * 4,
        4,
        ...spark.color.slice(0, 3),
        spark.power * fade
      )
      count++
    }
    return count
  }
}
