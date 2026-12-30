import type { Reel } from "../reel"
import { paint } from "../gl"
import { backdrop } from "./backdrop"
import { glazed, plain } from "./glaze"
import { RING_COUNT } from "./shapes"
import { SCENE, studioFor } from "./studio"

/** Glazed ceramics in a photo studio, and a vessel that changes on the wheel. */
export async function open(): Promise<Reel> {
  return {
    scenes: ["Bowl", "Vase", "Bottle", "Cup"].map((name) => ({
      name,
      length: SCENE,
    })),
    still: SCENE + 0.5,
    draw(stage, time) {
      const { pieces, shared, ground } = studioFor(stage, time)
      const segments = stage.height > 500 ? 144 : 80
      paint(stage, () => {
        pieces.forEach(({ turned, spot, turn, glaze, paint: coat }, self) => {
          const program = glaze ? glazed : plain
          program.draw(
            {
              ...shared,
              ...glaze,
              ...coat,
              rings: turned.rings,
              spot,
              turn,
              self,
              segments,
            },
            { count: (RING_COUNT - 1) * segments * 6, depth: true }
          )
        })
        // Last, because most of it is hidden by then.
        backdrop.draw({ ...shared, ...ground }, { depth: true })
      })
    },
  }
}
