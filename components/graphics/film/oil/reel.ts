import { loadTexture, paint } from "../gl"
import type { Reel } from "../reel"
import { TAU } from "../stage"

import { LENGTH, PAINTING, canvas } from "./canvas"
import { pigmentsOf } from "./colors"

/**
 * Vincent van Gogh, Wheat Field with Cypresses, 1889. The Metropolitan Museum of
 * Art, 1993.132, public domain. The painting was taken apart into its paints, how
 * high they stand and where the brush went, but not into its colors. Those come
 * from the theme.
 */
const load = async () => {
  const [air, land, strokes, flow, lights] = await Promise.all([
    loadTexture(new URL("./air.avif", import.meta.url), { mipmaps: true }),
    loadTexture(new URL("./land.avif", import.meta.url), { mipmaps: true }),
    loadTexture(new URL("./strokes.avif", import.meta.url), { mipmaps: true }),
    loadTexture(new URL("./flow.avif", import.meta.url)),
    loadTexture(new URL("./lights.avif", import.meta.url), { mipmaps: true }),
  ])
  return { air, land, strokes, flow, lights }
}

let loading: ReturnType<typeof load> | undefined

/** What part of the painting fills the stage. The tall cypress is always in it. */
function viewOf(aspect: number, time: number) {
  const [width, height] = PAINTING
  const turn = (time / LENGTH) * TAU
  const zoom = 1.045 - 0.035 * Math.cos(turn)
  const wide = Math.min(width, height * aspect) / zoom
  // A wide stage would lose the sky or the field, so the painting gives in a little.
  const squeeze = Math.min(1.33, Math.max(1, (aspect * height) / width))
  const tall = wide / aspect
  const drift = 0.5 + 0.5 * Math.sin(turn)
  const left = (width - wide) * (aspect < 1.3 ? 1 - 0.07 * drift : drift)
  const top = (height - tall * squeeze) * 0.1
  return { view: [left, top, wide, tall], squeeze }
}

export async function open(): Promise<Reel> {
  const pictures = await (loading ??= load())
  return {
    scenes: [{ name: "Wind", length: LENGTH }],
    still: 1,
    draw(stage, time) {
      const { width, height, palette } = stage
      const { view, squeeze } = viewOf(width / height, time)
      paint(stage, () =>
        canvas.draw({
          ...pictures,
          time,
          view,
          // The sky gives in more than the field.
          slope: [1.5 * squeeze - 0.5, 0.5 * squeeze + 0.5],
          dark: palette.dark ? 1 : 0,
          pigments: pigmentsOf(palette),
        })
      )
    },
  }
}
