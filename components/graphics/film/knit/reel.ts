import { createProgram, createTexture, paint, rgb, type Texture } from "../gl"
import type { Reel } from "../reel"
import { accentOf, clamp, popsOf, type Palette } from "../stage"
import { drawCharts } from "./chart"
import { KNIT, ROW } from "./shader"

const SCENES = [
  { name: "Horse", length: 5 },
  { name: "Wave", length: 5 },
]
const LENGTH = 10
const SCENE = LENGTH / SCENES.length
/** Each pattern stays for a moment before the next one gets knitted over it. */
const REST = 1.3
/** How many stitches a row is behind the one below. */
const LAG = 2.4
/** How many stitches are in the making at the same time. */
const LIVE = 24

/** How far outside the stage the needle waits for its turn. */
const AHEAD = 8

const fabric = createProgram({ fragment: KNIT })
let charts: Texture | undefined

const difference = (one: string, other: string) => {
  const against = rgb(other)
  return rgb(one).reduce(
    (sum, value, index) => sum + Math.abs(value - against[index]),
    0
  )
}

/** In the order of the letters in `sprites.ts`. */
function woolsOf(palette: Palette) {
  const { dark, colors } = palette
  const [pop] = popsOf(palette)
  const accent = colors[accentOf(palette)]
  // Where the main color is white itself, the bright wool has to step back.
  const bright =
    difference(colors.primary, colors["primary-12"]) < 0.2
      ? "chart-4"
      : "primary-12"
  return (
    dark
      ? [
          colors["primary-2"],
          colors.primary,
          accent,
          colors["primary-5"],
          colors["primary-7"],
          pop,
          colors[bright],
          colors["primary-3"],
        ]
      : [
          colors.card,
          colors.primary,
          accent,
          colors["primary-12"],
          colors["primary-7"],
          pop,
          colors.card,
          colors["chart-4"],
        ]
  ).flatMap(rgb)
}

/** Wide stages show about 56 stitches, and narrow ones enough for the horse. */
const stitchOf = (width: number, height: number) =>
  Math.min(Math.sqrt((width * height) / (56 * 39.4 * ROW)), width / 37)

export async function open(): Promise<Reel> {
  charts ??= createTexture(drawCharts())
  return {
    scenes: SCENES,
    still: 0.6,
    draw(stage, time) {
      const { width, height, palette } = stage
      const stitch = stitchOf(width, height)
      const second = time >= SCENE ? 1 : 0
      const share = clamp((time - second * SCENE - REST) / (SCENE - REST))
      const way = width / stitch + (height / stitch / ROW) * LAG + LIVE
      paint(stage, () =>
        fabric.draw({
          stitch,
          time: time / LENGTH,
          edge: share * (way + AHEAD) - AHEAD,
          lag: LAG,
          heading: second ? -1 : 1,
          second,
          dark: Number(palette.dark),
          wools: woolsOf(palette),
          charts: charts!,
        })
      )
    },
  }
}
