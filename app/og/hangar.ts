import { join } from "node:path"

import sharp from "sharp"

import { clamp, mix, type Palette } from "@/components/graphics/film/stage"
import { SHAPE, viewOf } from "@/components/graphics/scenes/hangar/camera"
import { lightsOf, scaled } from "@/components/graphics/scenes/hangar/lights"
import { OG_SIZE } from "@/lib/site"

const { width, height } = OG_SIZE

/** The cut of the logo: 40 degrees from the vertical, falling to the right. */
const LEAN = Math.tan((40 * Math.PI) / 180)
/** Where the hall begins at the top edge, and where its night does. */
const DAY = 252
const NIGHT = 560
const GAP = 11
/** The hall begins behind the words, so its lamps stay in sight. */
const LEFT = 190
const SCENE = width - LEFT

const FOLDER = join(process.cwd(), "components/graphics/scenes/hangar")

/** The part of a gray plate that the picture shows. Some files hold four plates. */
async function plate(file: string, cell?: [column: number, row: number]) {
  const picture = sharp(join(FOLDER, file))
  const { width: wide, height: tall } = await picture.metadata()
  const share = cell ? 0.5 : 1
  const [column, row] = cell ?? [0, 0]
  const view = viewOf(SCENE / height, { x: 0, y: 0 })
  return picture
    .extract({
      left: Math.round((column + view[0]) * share * wide),
      top: Math.round((row + view[1]) * share * tall),
      width: Math.round(view[2] * share * wide),
      height: Math.round(view[3] * share * tall),
    })
    .resize(SCENE, height, { fit: "fill" })
    .toColourspace("b-w")
    .raw()
    .toBuffer()
}

const load = () =>
  Promise.all([
    plate("sun.avif"),
    plate("sky.avif"),
    plate("strips.avif"),
    plate("lights.avif", [0, 0]),
    plate("lights.avif", [1, 0]),
    plate("lights.avif", [0, 1]),
    plate("masks.avif", [0, 0]),
    plate("masks.avif", [1, 0]),
    plate("masks.avif", [0, 1]),
    plate("masks.avif", [1, 1]),
  ])
let loading: ReturnType<typeof load> | undefined

/** Plates hold the square root of the light. */
const LINEAR = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2)

const channels = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))

/**
 * The hall of the shooter as the game shows it, with day on one side of a slanted
 * cut and night on the other. Left of both is room for words, in `ground`. This is
 * what the shader in backdrop.ts does, without the things that move.
 */
export async function paintHangar(
  day: Palette,
  night: Palette,
  ground: string
) {
  const plates = await (loading ??= load())
  const [sun, sky, strips, warn, relay, signs, near, space, paintA, paintB] =
    plates
  const mood = { time: 0.5, relay: 1, closed: 0, surge: 0 }
  const [bright, dark] = [day, night].map((palette) =>
    scaled(lightsOf(palette, mood), "hall")
  )
  const view = viewOf(SCENE / height, { x: 0, y: 0 })
  const paper = channels(ground)
  const pixels = Buffer.alloc(width * height * 3)

  for (let y = 0; y < height; y++) {
    const cut = y * LEAN
    for (let x = 0; x < width; x++) {
      const pixel = (y * width + x) * 3
      const at = y * SCENE + x - LEFT
      // How much of the pixel is paper: all of it left of the hall, some at an edge.
      const paperShare = Math.max(
        clamp(DAY + cut - x),
        Math.min(clamp(x - NIGHT - cut + GAP), clamp(NIGHT + cut - x))
      )
      if (paperShare === 1) {
        pixels.set(paper, pixel)
        continue
      }
      const light = x < NIGHT + cut ? bright : dark
      const [exposure, vivid, contrast] = light.grade
      const metres = 2 / Math.max(LINEAR[near[at]], 0.0004)
      const u = view[0] + ((x - LEFT) / SCENE) * view[2] - light.beam[0]
      const v = view[1] + (y / height) * view[3] - light.beam[1]
      const glow = Math.exp(-((u * SHAPE) ** 2 + v * v) / light.beam[2] ** 2)
      const air = 1 - Math.exp(-Math.min(metres, 52) * light.haze)
      const lit = 0.25 + light.beam[3] * glow
      const outside = space[at] / 255
      const color = [0, 0, 0]
      for (let c = 0; c < 3; c++) {
        let sum =
          light.cSun[c] * LINEAR[sun[at]] +
          light.cSky[c] * LINEAR[sky[at]] +
          light.cStrips[c] * LINEAR[strips[at]] +
          light.cWarn[c] * LINEAR[warn[at]] +
          light.cRelay[c] * LINEAR[relay[at]] +
          light.cSigns[c] * LINEAR[signs[at]]
        sum *= 1 + (light.paintA[c] - 1) * (paintA[at] / 255)
        sum *= 1 + (light.paintB[c] - 1) * (paintB[at] / 255)
        sum = sum * (1 - air * 0.55) + light.fog[c] * air * lit
        // There is no air outside, and the ground of the moon is dark there.
        color[c] = 1 - Math.exp(-sum * exposure * (1 - outside * 0.4))
      }
      const gray = 0.3 * color[0] + 0.59 * color[1] + 0.11 * color[2]
      const edge = (x / width - 0.5) ** 2 + (y / height - 0.5) ** 2
      const shade =
        1 - 0.42 * Math.max(0, Math.min(1, (edge * 1.7 - 0.28) / 0.67))
      for (let c = 0; c < 3; c++) {
        const toned = Math.max(0, gray + (color[c] - gray) * vivid)
        const shown = 255 * shade * Math.min(1, toned ** contrast) ** (1 / 2.2)
        pixels[pixel + c] = mix(shown, paper[c], paperShare)
      }
    }
  }
  return sharp(pixels, { raw: { width, height, channels: 3 } })
}
