import type { Reel } from "../reel"
import type { Palette, Stage } from "../stage"

import { drawFallingStars, drawFireflies, drawGulls } from "./birds"
import { inksOf } from "./colors"
import { drawBeam, drawFarShore, drawIslands } from "./land"
import { drawMeadow } from "./meadow"
import { DRAWINGS, LOOP, layoutOf, type Moment } from "./scene"
import { drawWater, drawWaves } from "./sea"
import { EMPTY, createSheet, stamp } from "./sheet"
import { drawShore, drawTrack } from "./shore"
import { CLOUD_HOLD, drawBackdrop, drawClouds } from "./sky"
import { drawTrain } from "./train"

/** Keeps the last few results, as several themes and sizes take turns. */
function recall<T>(most: number, make: (key: string) => T) {
  const known = new Map<string, T>()
  return (key: string) => {
    const found = known.get(key)
    if (found !== undefined) return found
    if (known.size >= most) known.delete(known.keys().next().value!)
    const made = make(key)
    known.set(key, made)
    return made
  }
}

const palettes = new WeakMap<Palette, Uint32Array>()

function inksFor(palette: Palette) {
  let inks = palettes.get(palette)
  if (!inks) palettes.set(palette, (inks = inksOf(palette)))
  return inks
}

/** The parts that never move, and a picture to draw the rest into. */
const workplaceOf = recall(8, (key) => {
  const [width, height, dark] = key.split(" ").map(Number)
  const layout = layoutOf(width, height)
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")!
  const image = ctx.createImageData(width, height)
  return {
    layout,
    canvas,
    ctx,
    image,
    colors: new Uint32Array(image.data.buffer),
    sheet: createSheet(width, height),
    backdrop: drawBackdrop(layout, dark === 1),
    scenery: createSheet(width, height),
    /** Which clouds the scenery shows. */
    clouds: -1,
  }
})

type Workplace = ReturnType<typeof workplaceOf>

/** Clouds, mountain and water change so rarely that most pictures share them. */
function updateScenery(place: Workplace, { dark, frame }: Moment) {
  const clouds = frame - (frame % CLOUD_HOLD)
  if (place.clouds === clouds) return
  place.clouds = clouds
  place.scenery.pixels.fill(EMPTY)
  drawClouds(place.scenery, place.layout, dark, clouds)
  drawFarShore(place.scenery, place.layout, dark)
  drawWater(place.scenery, place.layout)
}

function drawPicture(place: Workplace, moment: Moment) {
  const { sheet, backdrop, scenery } = place
  updateScenery(place, moment)
  sheet.pixels.set(backdrop.pixels)
  if (moment.dark) drawFallingStars(sheet, moment)
  stamp(sheet, scenery, 0, 0)
  if (moment.dark) drawBeam(sheet, moment)
  drawWaves(sheet, moment)
  drawIslands(sheet, moment)
  if (!moment.dark) drawGulls(sheet, moment)
  drawShore(sheet, moment)
  drawTrack(sheet, moment)
  drawTrain(sheet, moment)
  drawMeadow(sheet, moment)
  if (moment.dark) drawFireflies(sheet, moment)
}

/** About as many small pixels as an old handheld had, whatever the shape. */
const PIXELS = 256 * 144

function draw({ ctx, width, height, palette }: Stage, time: number) {
  const scale = Math.max(
    1,
    Math.floor(Math.sqrt((width * height) / PIXELS) + 0.45)
  )
  const [columns, rows] = [Math.ceil(width / scale), Math.ceil(height / scale)]
  const place = workplaceOf(`${columns} ${rows} ${palette.dark ? 1 : 0}`)
  const frame = Math.floor(time * DRAWINGS) % (LOOP * DRAWINGS)
  const moment = { layout: place.layout, dark: palette.dark, time, frame }
  drawPicture(place, moment)
  const inks = inksFor(palette)
  const { pixels } = place.sheet
  for (let index = 0; index < pixels.length; index++) {
    place.colors[index] = inks[pixels[index]]
  }
  place.ctx.putImageData(place.image, 0, 0)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(
    place.canvas,
    -((columns * scale - width) >> 1),
    -((rows * scale - height) >> 1),
    columns * scale,
    rows * scale
  )
}

const reel: Reel = {
  scenes: [
    { name: "Bay", length: 4 },
    { name: "Crossing", length: 4 },
    { name: "Lighthouse", length: 4 },
  ],
  still: 9.75,
  draw,
}

export const open = (): Promise<Reel> => Promise.resolve(reel)
