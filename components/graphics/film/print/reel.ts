import { loadTexture, paint } from "../gl"
import type { Reel } from "../reel"
import { between, clamp, ease, mix, type Stage } from "../stage"
import { inksOf } from "./inks"
import { ASPECT } from "./motion"
import { createPaper } from "./paper"
import { ground, layer, spray } from "./shaders"

const SCENES = [
  { name: "Paper", length: 0.7 },
  { name: "Lines", length: 1.1 },
  { name: "Inks", length: 3.5 },
  { name: "Sea", length: 5.7 },
  { name: "Fresh sheet", length: 1 },
]
const LENGTH = 12
const SEA = 5.3
const NEXT = 11

/** When each plate comes down, and from where it slips into place. */
const PRESSES = [
  { name: "lines", at: 0.7, from: [-0.012, -0.02] },
  { name: "light", at: 1.8, from: [0.022, -0.012] },
  { name: "body", at: 2.4, from: [-0.024, 0.01] },
  { name: "deep", at: 3.0, from: [0.02, 0.018] },
  { name: "sky", at: 3.6, from: [0, -0.026] },
  { name: "boats", at: 4.2, from: [0.024, 0.012] },
  { name: "foam", at: 4.7, from: [0, 0] },
]

/** From back to front: the part of the print, and how fine its net is. */
const LAYERS = [
  { depth: 0, bounds: [0.77, 0.6, 1.1, 0.8], cells: [1, 1] },
  { depth: 1, bounds: [0.81, 0.5, 1.4, 0.8], cells: [1, 1] },
  { depth: 2, bounds: [0, 0.05, 0.92, 0.79], cells: [120, 96] },
  { depth: 3, bounds: [0, 0.38, ASPECT, 1], cells: [64, 28] },
  { depth: 4, bounds: [0.59, 0.72, 1.26, 1], cells: [1, 1] },
  { depth: 5, bounds: [0.83, 0.64, ASPECT, 1], cells: [36, 20] },
]

const load = () =>
  Promise.all([
    loadTexture(new URL("./blues.avif", import.meta.url), { mipmaps: true }),
    loadTexture(new URL("./colors.avif", import.meta.url), { mipmaps: true }),
    loadTexture(new URL("./layers.avif", import.meta.url), { mipmaps: true }),
    createPaper(),
  ])

let loading: ReturnType<typeof load> | undefined

/** First the whole sheet with its margin, then close enough to get wet. */
function cameraOf({ width, height }: Stage, time: number) {
  const aspect = width / height
  const stretch = Math.min(1.07, Math.max(1, aspect / ASPECT))
  const whole = Math.min(1, Math.max(0.92, width / (height * ASPECT * stretch)))
  const sheet = height * 0.93 * Math.min(1, whole)
  const full = Math.max(height, width / (ASPECT * stretch)) * 1.012
  const near = between(time, SEA - 0.3, SEA + 2.6, ease.soft)
  const drift = clamp((time - SEA) / (LENGTH - SEA)) * 0.015
  // Every plate pushes the sheet a little.
  const push = PRESSES.reduce(
    (sum, { at }) => sum + (time < at ? 0 : Math.exp((at - time) * 9)),
    0
  )
  const scale = mix(sheet * (1 - push * 0.007), full * (1 + drift), near)
  const narrow = clamp((1.4 - aspect) / 0.84)
  const x = mix(ASPECT / 2, 0.79, narrow)
  // The crest needs air above it more than the front water needs room below.
  const room = Math.max(0, 1 - height / scale) / 2
  const y = 0.5 - Math.max(0, room - 0.04)
  return [x, y, scale, stretch]
}

function draw(
  stage: Stage,
  time: number,
  [blues, colors, layers, paper]: Awaited<ReturnType<typeof load>>
) {
  const pressed = PRESSES.map(({ at }) => time - at)
  const slips = PRESSES.flatMap(({ at, from }) => {
    const left = 1 - between(time, at, at + 0.42, ease.out)
    return from.map((value) => value * left)
  })
  const awake = time - SEA
  const values = {
    camera: cameraOf(stage, time),
    night: stage.palette.dark ? 1 : 0,
    inks: Object.values(inksOf(stage.palette)).flat(),
    pressed,
    slips,
    blues,
    colors,
    layers,
    paper,
    sea: Math.max(0, awake),
    // The drops hang still in the print and pick up speed with the sea.
    flow:
      40 + Math.max(0, awake - 0.4 * (1 - Math.exp(-Math.max(0, awake) * 2.5))),
    swell: between(awake, 0, 1.6, ease.soft),
    edge: 0,
  }
  paint(stage, () => {
    ground.draw(values)
    for (const { depth, bounds, cells } of LAYERS) {
      if (depth === 3)
        spray.draw(values, { count: 6, instances: 340, blend: true })
      layer.draw(
        { ...values, depth, bounds, cells },
        { count: cells[0] * cells[1] * 6, blend: true }
      )
    }
    if (time > NEXT) {
      // It starts far enough outside to hide its shadow.
      const start = stage.width + stage.height * 0.3
      const edge = mix(start, 0.001, between(time, NEXT, LENGTH - 0.02))
      ground.draw(
        { ...values, camera: cameraOf(stage, 0), edge },
        { blend: true }
      )
    }
  })
}

export async function open(): Promise<Reel> {
  const textures = await (loading ??= load())
  return {
    scenes: SCENES,
    still: 9,
    draw: (stage, time) => draw(stage, time, textures),
  }
}
