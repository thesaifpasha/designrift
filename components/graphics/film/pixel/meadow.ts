import { TAU, mix } from "../stage"

import { DRAWINGS, LOOP, traveled, type Layout, type Moment } from "./scene"
import {
  INK,
  box,
  chance,
  dot,
  isDithered,
  modulo,
  sprite,
  stamp,
  type Sheet,
} from "./sheet"

const LAST = LOOP * DRAWINGS

/** How far the wind bends things, in gusts that run through the grass. */
const windAt = (x: number, frame: number) =>
  -2.2 -
  1.6 * Math.sin((frame / LAST) * 6 * TAU + x * 0.045) -
  0.8 * Math.sin((frame / LAST) * 15 * TAU + x * 0.11)

/** The slope in front of the track, in rows that get faster and larger. */
export function drawMeadow(sheet: Sheet, moment: Moment) {
  const { layout, time, frame } = moment
  const { width, height, ground } = layout
  const top = ground + 9
  const rows = Math.max(2, Math.round((height - top) / 15))
  for (let row = 0; row <= rows; row++) {
    const near = row / rows
    const y = Math.round(mix(top, height + 2, near))
    const cell = Math.round(mix(9, 14, near))
    const count = Math.round((mix(108, 168, near) * LOOP) / cell)
    const shift = traveled(time, count * cell)
    // Lit at the back and dark at the front, which frames the picture.
    const ink = [INK.black, INK.near][rows - row] ?? INK.leaf
    if (row === 1) drawRoadside(sheet, moment, y - 1)
    drawTurf(sheet, y, ink, row < rows - 2 ? (height - top) / rows : 0)
    const first = Math.floor(shift / cell) - 2
    for (let index = first; index * cell - shift < width + 24; index++) {
      const seed = modulo(index, count)
      // Nothing grows on the road.
      if (row === rows && Math.abs(seed * cell - CROSSING + 20) < 38) continue
      const x = index * cell - shift + Math.floor(chance(seed, row) * 5)
      const plant = { sheet, x, y: y + 2, near, wind: windAt(x, frame) }
      // Neighbors belong together: tall or short, in bloom or not.
      const patch = chance(Math.floor(seed / 5), row + 20)
      drawTuft(plant, ink, seed + row * 777, 0.7 + patch * 0.5)
      const kind = chance(seed, row + 50)
      if (patch > 0.4 && kind < 0.6) drawFlower(plant, seed, row)
      else if (patch < 0.2 && kind > 0.4) drawReed(plant, seed)
    }
  }
  drawCrossing(sheet, moment, height - 5)
}

/** The ground between the blades. It gets dark where the next row is bright. */
function drawTurf(sheet: Sheet, y: number, ink: number, fade: number) {
  box(sheet, 0, y, sheet.width, sheet.height - y, ink)
  if (fade === 0) return
  for (let row = 3; row < fade + 4; row++) {
    for (let x = 0; x < sheet.width; x++) {
      const isDark = isDithered(x, y + row, (row / fade - 0.25) * 1.9)
      if (isDark) dot(sheet, x, y + row, INK.near)
    }
  }
}

interface Plant {
  sheet: Sheet
  x: number
  y: number
  near: number
  wind: number
}

/** A stalk that bends more the higher it gets. Gives the place of its tip. */
function drawStalk(
  { sheet, x, y, wind }: Plant,
  height: number,
  lean: number,
  ink: number
) {
  let tip = x
  for (let up = 0; up <= height; up++) {
    const share = up / height
    tip = Math.round(x + lean * share + wind * share * share * (height / 9))
    dot(sheet, tip, y - up, ink)
  }
  return { x: tip, y: y - height }
}

/** Blades that fan out from one root: where they start, lean and end. */
const BLADES = [
  [-4, -6, 0.5],
  [-2, -4, 0.8],
  [0, 0, 1],
  [2, 3, 0.75],
  [4, 6, 0.45],
]

function drawTuft(plant: Plant, ink: number, seed: number, scale: number) {
  const size = mix(6, 18, plant.near) * scale
  const light = ink === INK.near ? INK.leaf : ink === INK.black ? INK.near : ink
  for (const [index, [from, lean, share]] of BLADES.entries()) {
    const height = Math.round(size * share * (0.75 + chance(seed, index) * 0.5))
    const x = plant.x + from
    // One blade on the bright side catches the light.
    const tone = index === 3 ? light : ink
    drawStalk({ ...plant, x }, height, lean * (size / 13), tone)
    if (plant.near === 0) continue
    // Broad at the foot.
    drawStalk({ ...plant, x: x + 1 }, Math.round(height * 0.6), lean / 3, ink)
    drawStalk({ ...plant, x: x - 1 }, Math.round(height * 0.35), 0, ink)
    if (plant.near < 1) continue
    drawStalk({ ...plant, x: x + 1 }, Math.round(height * 0.85), lean, ink)
    drawStalk({ ...plant, x: x + 2 }, Math.round(height * 0.5), lean / 3, ink)
  }
}

const SMALL = ["t", "w", "g"].map((petal) =>
  sprite(
    `
.x.
xgx
.x.`.replaceAll("x", petal)
  )
)
const MIDDLE = [
  sprite(`
t.t.t
ttttt
ttttt
.ttt.`),
  sprite(`
.www.
wwgww
wgggw
wwgww
.www.`),
  sprite(`
.ggg.
ggdgg
gdddg
ggdgg
.ggg.`),
]
const LARGE = ["tb", "wb", "gw"].map(([petal, vein]) =>
  sprite(
    `
..xx.xx..
.xxx.xxx.
.xxyxyxx.
xxxgggxxx
xxygggyxx
.xxgggxx.
.xxxyxxx.
..xx.xx..`
      .replaceAll("x", petal)
      .replaceAll("y", vein)
  )
)

function drawFlower(plant: Plant, seed: number, row: number) {
  const { near } = plant
  const height = Math.round(mix(7, 17, near) + chance(seed, 71) * 5)
  const tip = drawStalk(plant, height, 0, INK.leaf)
  const set = near < 0.3 ? SMALL : near < 0.8 ? MIDDLE : LARGE
  // Mostly one kind in a patch, with a few strangers.
  const patch = chance(Math.floor(seed / 7), row + 33)
  const pick = chance(seed, 34) > 0.8 ? chance(seed, 35) : patch
  const flower = set[pick < 0.5 ? 0 : pick < 0.88 ? 1 : 2]
  stamp(
    plant.sheet,
    flower,
    tip.x - (flower.width >> 1),
    tip.y - (flower.height >> 1)
  )
}

const PLUMES = [
  sprite(`
ww....
.www..
..www.
...wwr
....wr
.....r`),
  sprite(`
w........
www.w....
.wwww....
..wwwww..
...wwwww.
..w.wwwwr
.....wwwr
......wwr
.......rr
........r`),
]

/** Pampas grass, whose plume catches the light and hangs with the wind. */
function drawReed(plant: Plant, seed: number) {
  const height = Math.round(mix(10, 20, plant.near) + chance(seed, 21) * 5)
  const tip = drawStalk(plant, height, -1, INK.leaf)
  const plume = PLUMES[plant.near > 0.4 ? 1 : 0]
  const { width } = plume
  stamp(plant.sheet, plume, tip.x - width + 1, tip.y - plume.height + 1)
}

/** Pixels until fence and signal come around again. */
const ROAD = 1440
const SIGNAL = 380

function drawRoadside(sheet: Sheet, { layout, time }: Moment, y: number) {
  const shift = traveled(time, ROAD)
  const at = (place: number) => modulo(place - shift + 200, ROAD) - 200
  for (let post = 0; post < ROAD; post += 18) {
    const x = at(post)
    if (x > layout.width + 18 || post % 720 > 540) continue
    box(sheet, x, y - 11, 18, 1, INK.black)
    box(sheet, x, y - 7, 18, 1, INK.black)
    box(sheet, x, y - 13, 2, 15, INK.black)
    box(sheet, x, y - 14, 2, 1, INK.pearl)
  }
  drawSignal(sheet, at(SIGNAL), y)
}

function drawSignal(sheet: Sheet, x: number, y: number) {
  box(sheet, x, y - 52, 2, 54, INK.black)
  box(sheet, x + 1, y - 40, 1, 42, INK.dark)
  box(sheet, x - 3, y - 68, 8, 20, INK.black)
  box(sheet, x - 2, y - 69, 6, 1, INK.black)
  box(sheet, x - 1, y - 66, 4, 4, INK.dark)
  box(sheet, x - 1, y - 60, 4, 4, INK.dark)
  box(sheet, x - 1, y - 54, 4, 4, INK.pop)
  box(sheet, x, y - 53, 1, 1, INK.white)
}

/** A schoolgirl with her bicycle, waiting for the train to pass. */
const WAITING = sprite(`
....####...............
...######..............
...###rrr..............
...###rrr..............
...####r...............
....#ww................
...wwwww...............
..wwwwwww...####.......
..wwwwwwwrrr...#.......
..wwww.........##......
..wwww...#######.#.....
..tttt...##...#..#.....
.tttttt#####.#.#####...
.ttttt#...##.##.#..##..
...rr#.....#.#.#....#..
...rr#..#..###.#..#.#..
...ww#.....#...#....#..
...###.#...#...##..##..
...##..####.....####...`)

/** Pixels until the front row and the crossing in it come around again. */
const CLOSE = 2016
const CROSSING = 1037

/** Narrower and slower towards the track, just like the rows of grass beside it. */
function drawRoad(sheet: Sheet, { width, height, ground }: Layout, x: number) {
  const middle = width / 2
  for (let y = ground + 1; y < height; y++) {
    const share = (y - ground - 9) / (height - ground - 9)
    const scale = mix(108, 168, Math.max(0, share)) / 168
    const at = (place: number) =>
      Math.round(middle + (x + place - middle) * scale)
    const [left, right] = [at(-50), at(8)]
    box(sheet, left, y, right - left, 1, INK.foam)
    dot(sheet, left, y, INK.sea)
    dot(sheet, right - 1, y, INK.sea)
    if (y % 8 < 4) box(sheet, at(-22), y, 2, 1, INK.white)
  }
}

function drawCrossing(sheet: Sheet, moment: Moment, y: number) {
  const { layout, time, frame } = moment
  const x = modulo(CROSSING - traveled(time, CLOSE) + 200, CLOSE) - 200
  if (x > sheet.width + 60) return
  drawRoad(sheet, layout, x)
  box(sheet, x, y - 40, 2, 46, INK.black)
  box(sheet, x + 1, y - 38, 1, 44, INK.dark)
  // Crossed boards, and below them two lamps that take turns.
  for (const [grow, ink] of [
    [1, INK.black],
    [0, INK.white],
  ]) {
    for (let step = -7; step <= 7; step++) {
      const slope = Math.round(step * 0.65)
      const size = 2 + grow * 2
      box(sheet, x + step - grow, y - 41 + slope - grow, size, size, ink)
      box(sheet, x + step - grow, y - 41 - slope - grow, size, size, ink)
    }
  }
  const isLeft = Math.floor(frame / 6) % 2 === 0
  box(sheet, x - 7, y - 29, 16, 2, INK.black)
  for (const [side, isOn] of [
    [-10, isLeft],
    [6, !isLeft],
  ] as const) {
    box(sheet, x + side, y - 31, 6, 6, INK.black)
    box(sheet, x + side + 1, y - 30, 4, 4, isOn ? INK.pop : INK.dark)
    if (isOn) dot(sheet, x + side + 1, y - 30, INK.white)
  }
  // The barrier is down.
  for (let part = 0; part < 12; part++) {
    const ink = part % 2 ? INK.black : INK.glow
    box(sheet, x - 48 + part * 4, y - 13, 4, 2, ink)
  }
  stamp(sheet, WAITING, x - 38, y + 1 - WAITING.height)
}
