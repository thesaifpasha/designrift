import { TAU } from "../stage"

import { traveled, type Layout, type Moment } from "./scene"
import {
  EMPTY,
  INK,
  box,
  chance,
  createSheet,
  dot,
  isDithered,
  modulo,
  sprite,
  stamp,
  type Sheet,
} from "./sheet"

/** A single high mountain with snow, and a city along the far shore. */
export function drawFarShore(sheet: Sheet, layout: Layout, dark: boolean) {
  const { width, horizon, moon } = layout
  // Far things are pale by day.
  const ink = dark ? INK.sea : INK.foam
  const middle = Math.max(moon.x - 88, Math.round(width * 0.2))
  const top = 37
  for (let x = -74; x <= 74; x++) {
    const share = Math.abs(x) / 74
    const height = Math.round(Math.min(top, 44 * (1 - share) ** 1.75 + 1))
    const isLit = x > 1
    // The snow reaches down in tongues of different length.
    const snow =
      9 + [0, 2, 4, 6, 4, 2, 0, 1, 3, 5, 8, 10, 7, 4, 2][modulo(x + 41, 15)]
    for (let up = 0; up < height; up++) {
      const down = top - up
      const y = horizon - 1 - up
      const isSnow = down <= snow - Math.abs(x) * 0.12
      const isFoggy = isDithered(middle + x, y, 0.75 - up / 9)
      dot(
        sheet,
        middle + x,
        y,
        isSnow ? (isLit ? INK.white : INK.pearl) : isFoggy ? INK.low : ink
      )
    }
  }
  drawCity(sheet, moon.x - 34, horizon, ink)
}

function drawCity(sheet: Sheet, from: number, horizon: number, wall: number) {
  let x = from
  for (let index = 0; x < sheet.width; index++) {
    const wide = 3 + Math.floor(chance(index, 1) * 6)
    const middle = 1 - Math.min(1, Math.abs(index - 9) / 11)
    const high = 2 + Math.round((chance(index, 2) * 6 + 2) * middle)
    box(sheet, x, horizon - high, wide, high, wall)
    if (high > 7) box(sheet, x + 1, horizon - high - 2, 1, 2, wall)
    for (let row = 1; row < high; row += 2) {
      for (let column = 1; column < wide - 1; column += 2) {
        const light = chance(index * 31 + column, row)
        if (light > 0.45) continue
        const ink = light < 0.06 ? INK.pop : INK.glow
        dot(sheet, x + column, horizon - high + row, ink)
      }
    }
    x += wide + (chance(index, 4) > 0.7 ? 2 : 0)
  }
}

const PINES = sprite(`
..............lll.................
............llnnnl................
...........lnnnnnnn...............
.....lll....nnn#nn................
...llnnnl.....##....lll...........
..nnnnnnnn...##...llnnnll.........
.....#nn.....#...nnnnnnnnn........
......##....##......#nnn..........
.......##...#......##.............
........#..##.....##....lll.......
.........#.##....##....lnnnl......
......lll##.##..##....nnnnnnn.....
....llnnnnn#nnl#nlll....#.........
...lnnnnnnnnnnnnnnnnlll.##........
..lnnfnnnnnffnnnnnnnnnnlnnll......
.lnnnfnnnnnnffnnnnfnnnnnnnnnll....
.nnnffnnn#nnnfnnnnffnnnn#nnnnnll..
nnnnf#nnn##nnnnn#nnfnnnn##nnnfnnn.
nnn##nnnn###nnnn##nnnnn###nnnffnnn
`)

const GATE = sprite(`
t...................t
ttttttttttttttttttttt
.ddddddddddddddddddd.
....tt.........tt....
....td.........td....
..ttttttttttttttttt..
..ddddddddddddddddd..
....td.........td....
....td.........td....
....td.........td....
....td.........td....
....td.........td....
....td.........td....
....##.........##....
....##.........##....
`)

const YACHT = sprite(`
.......#.......
......w#.......
......w#b......
.....ww#b......
.....ww#bb.....
....www#bb.....
....www#bbb....
...wwww#bbb....
...wwww#bbbb...
..wwwww#bbbb...
.......#.......
tttttttttttttt.
.dddddddddddd..
..##########...
`)

const TRAWLER = sprite(`
.........#..........
.........#..........
........g#..........
.........##.........
....#....#.#........
....#..wwwww........
....#..wggwg.....#..
....#..wwwww...###..
tttt#ttttttttttttt..
.tttttttttttttttt...
.dddddddddddddd.....
..############......
`)

const REEF = sprite(`
.....lll......
....lnnnl.....
..llnnfnnn....
.lnnnnffnnnl..
lnnf#nnnf#nnn.
nnff##nnn##nnn
`)

/** Pixels until the islands come around again. Wider than any picture. */
const COAST = 456
/** Where the islands meet the water, from the top of their sheet. */
const SHORE = 50
/** The middle of the lamp of the lighthouse. */
const LAMP = { x: 249, y: 8 }

/** Heights of the cape, every eight pixels. */
const CAPE = [0, 3, 6, 9, 14, 17, 18, 20, 20, 19, 20, 17, 11, 8, 3, 0]

const islands = (() => {
  const sheet = createSheet(COAST, SHORE)
  const left = 190
  for (let x = 0; x < (CAPE.length - 1) * 8; x++) {
    const step = Math.floor(x / 8)
    const share = (x % 8) / 8
    const high = CAPE[step] + (CAPE[step + 1] - CAPE[step]) * share
    const top = SHORE - Math.round(high + chance(step, 8) * 1.4)
    for (let y = top; y < SHORE; y++) {
      const grain = modulo(x + Math.floor((y - top) / 2) * 3, 17)
      const isFace = y - top > 5 && grain < 4 - (y - top) / 7
      const ink = y - top < 1 ? INK.leaf : isFace ? INK.sea : INK.near
      dot(sheet, left + x, y, ink)
    }
  }
  // Round trees on both sides of the tower.
  for (const [x, y, radius] of [
    [214, 36, 5],
    [221, 33, 6],
    [229, 32, 5],
    [272, 31, 5],
    [279, 35, 6],
    [287, 39, 4],
  ])
    drawTree(sheet, x, y, radius)
  drawLighthouse(sheet)
  stamp(sheet, PINES, 78, SHORE - PINES.height)
  stamp(sheet, GATE, 128, SHORE - GATE.height)
  stamp(sheet, REEF, 312, SHORE - REEF.height)
  stamp(sheet, YACHT, 360, SHORE - YACHT.height)
  stamp(sheet, REEF, 34, SHORE - 4)
  stamp(sheet, TRAWLER, 410, SHORE - TRAWLER.height)
  return sheet
})()

function drawTree(sheet: Sheet, x: number, y: number, radius: number) {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (dx * dx + dy * dy > radius * radius + 1) continue
      const isLit = dx * 0.6 - dy > radius * 0.55
      dot(sheet, x + dx, y + dy, isLit ? INK.leaf : INK.near)
    }
  }
}

function drawLighthouse(sheet: Sheet) {
  const { x, y } = LAMP
  box(sheet, x, y - 7, 1, 3, INK.black)
  box(sheet, x - 1, y - 4, 3, 1, INK.train)
  box(sheet, x - 2, y - 3, 5, 1, INK.train)
  box(sheet, x - 2, y - 2, 5, 4, INK.glow)
  box(sheet, x - 2, y - 2, 1, 4, INK.black)
  box(sheet, x + 2, y - 2, 1, 4, INK.black)
  box(sheet, x - 4, y + 2, 9, 1, INK.black)
  for (let row = 0; row < 20; row++) {
    const half = 2 + Math.floor(row / 8)
    const isRed = Math.floor(row / 5) % 2 === 1
    box(
      sheet,
      x - half,
      y + 3 + row,
      half + 1,
      1,
      isRed ? INK.dark : INK.bright
    )
    box(sheet, x + 1, y + 3 + row, half, 1, isRed ? INK.train : INK.white)
  }
  box(sheet, x, y + 11, 1, 2, INK.black)
  // The keeper's house.
  box(sheet, x + 6, y + 18, 11, 6, INK.white)
  box(sheet, x + 5, y + 16, 13, 2, INK.train)
  box(sheet, x + 8, y + 20, 2, 2, INK.glow)
  box(sheet, x + 13, y + 20, 2, 4, INK.dark)
}

/** Islands, boats and the lighthouse, with their mirror image. */
export function drawIslands(sheet: Sheet, { layout, time, frame }: Moment) {
  const water = layout.horizon + 7
  const shift = modulo(traveled(time, COAST) + 208, COAST)
  for (const x of [-shift, COAST - shift]) {
    drawMirror(sheet, x, water, frame)
    stamp(sheet, islands, x, water - SHORE)
  }
}

function drawMirror(sheet: Sheet, left: number, water: number, frame: number) {
  for (let row = 0; row < 9; row++) {
    const from = (SHORE - 1 - row * 2) * COAST
    const sway = Math.round(Math.sin(row * 1.9 + (frame / 24) * TAU) * 0.9)
    for (let x = 0; x < COAST; x++) {
      if (islands.pixels[from + x] === EMPTY) continue
      if (row > 1 && (x + row * 5) % 13 < row) continue
      dot(sheet, left + x + sway, water + row, INK.deep)
    }
  }
}

/** What a beam of light turns a color into. */
const BRIGHTER: Partial<Record<number, number>> = {
  [INK.zenith]: INK.middle,
  [INK.high]: INK.low,
  [INK.middle]: INK.low,
  [INK.low]: INK.haze,
  [INK.haze]: INK.bright,
  [INK.sea]: INK.low,
}

/** Turns with the lamp, so it gets short when it points at us. */
export function drawBeam(sheet: Sheet, { layout, time, frame }: Moment) {
  const shift = modulo(traveled(time, COAST) + 208, COAST)
  const y = layout.horizon + 7 - SHORE + LAMP.y
  for (const start of [-shift, COAST - shift]) {
    const x = start + LAMP.x
    const reach = Math.cos((frame / 48) * TAU) * 92
    for (const length of [reach, -reach]) {
      const side = Math.sign(length)
      for (let step = 4; step < Math.abs(length); step++) {
        const half = Math.round(1 + step * 0.09)
        for (let row = -half; row <= half; row++) {
          const px = x + side * step
          if (px < 0 || px >= sheet.width) continue
          const at = (y + row) * sheet.width + px
          // It gets thin towards its end.
          const share = (1 - step / Math.abs(length)) * 1.8
          const ink = BRIGHTER[sheet.pixels[at]]
          if (ink !== undefined && isDithered(px, y + row, share)) {
            sheet.pixels[at] = ink
          }
        }
      }
    }
  }
}
