import { mix } from "../stage"

import { DRAWINGS, LOOP, type Layout, type Moment } from "./scene"
import { INK, box, chance, dot, isDithered, type Sheet } from "./sheet"

const LAST = LOOP * DRAWINGS

export function drawWater(sheet: Sheet, { width, horizon, ground }: Layout) {
  const deep = ground - horizon
  for (let y = horizon; y < ground; y++) {
    const share = (y - horizon) / deep
    for (let x = 0; x < width; x++) {
      const isDeep = isDithered(x, y, (share - 0.12) * 2.6)
      dot(sheet, x, y, isDeep ? INK.deep : INK.sea)
    }
  }
  box(sheet, 0, horizon, width, 1, INK.foam)
}

/** Every row of waves slides at its own speed, faster the nearer it is. */
export function drawWaves(sheet: Sheet, moment: Moment) {
  const { layout, time } = moment
  const { width, horizon, ground } = layout
  for (let y = horizon + 2; y < ground - 6; y++) {
    const share = (y - horizon) / (ground - horizon)
    const cell = Math.round(mix(13, 46, share))
    // A whole number of waves passes by in one loop.
    const count = Math.round((mix(26, 84, share) * LOOP) / cell)
    const shift = Math.floor((time / LOOP) * count * cell)
    const first = Math.floor(shift / cell)
    for (let index = first - 1; index * cell - shift < width; index++) {
      const seed = index % count
      const kind = chance(seed, y)
      if (kind > 0.5) continue
      const size = life(moment.frame, 3, chance(seed, y + 99))
      const long = Math.round(mix(5, 20, share) * (0.5 + kind) * size)
      if (long < 2) continue
      const x = index * cell - shift + Math.floor(chance(seed, y + 40) * cell)
      const ink = kind < 0.2 ? INK.foam : kind < 0.36 ? INK.sea : INK.deep
      box(sheet, x - (long >> 1), y, long, 1, ink)
    }
  }
  drawGlitter(sheet, moment)
}

/** From 0 to 1 and back, a whole number of times in a loop. */
const life = (frame: number, rounds: number, start: number) =>
  Math.sin((((frame / LAST) * rounds + start) % 1) * Math.PI)

/** The road of light below the moon. */
function drawGlitter(sheet: Sheet, { layout, frame, dark }: Moment) {
  const { horizon, ground, moon } = layout
  for (let y = horizon; y < ground - 6; y++) {
    const share = (y - horizon) / (ground - horizon)
    const half = moon.radius * mix(0.95, 0.8, share)
    const row = y - horizon
    // The middle stays closed near the horizon and falls apart below.
    for (let index = 0; index < 7; index++) {
      const start = chance(index, row * 3 + 1)
      const size = life(frame, 5 + (index % 4), start)
      const place = (index + chance(index, row) - 3.5) / 3.5
      const long = Math.round(
        mix(9, 15, share) * size * (1.15 - Math.abs(place) * 0.8)
      )
      if (long < 2) continue
      const x = Math.round(moon.x + place * half)
      const isCore = Math.abs(place) < 0.62
      box(
        sheet,
        x - (long >> 1),
        y,
        long,
        1,
        isCore ? INK.white : dark ? INK.foam : INK.glow
      )
    }
  }
}
