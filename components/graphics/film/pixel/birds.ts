import { TAU } from "../stage"

import { DRAWINGS, LOOP, type Moment } from "./scene"
import { INK, chance, dot, sprite, stamp, type Sheet } from "./sheet"

const WINGS = [
  sprite(`
n.......n
.nn...nn.
...nnn...
....n....`),
  sprite(`
.nnn.nnn.
n...n...n
....n....`),
  sprite(`
...nnn...
.nnnnnnn.
n.......n`),
]
const BEATS = [0, 1, 2, 1]

/** Gulls that glide along with the train. */
export function drawGulls(sheet: Sheet, { layout, time, frame }: Moment) {
  const { width, horizon } = layout
  for (let index = 0; index < 5; index++) {
    const turn = (time / LOOP) * TAU
    const x = width * (0.28 + index * 0.075) + Math.sin(turn + index) * 16
    const y =
      horizon * 0.42 + (index % 3) * 9 + Math.sin(turn * 2 + index * 1.3) * 5
    const isGliding = (frame + index * 17) % 48 > 26
    const wing = isGliding ? 1 : BEATS[((frame + index * 5) >> 1) % 4]
    stamp(sheet, WINGS[wing], Math.round(x), Math.round(y))
  }
}

/** Sparks that glow for a moment above the meadow. */
export function drawFireflies(sheet: Sheet, { layout, frame }: Moment) {
  const { width, height, ground } = layout
  const deep = height - ground - 12
  const count = Math.round((width * deep) / 420)
  for (let index = 0; index < count; index++) {
    const life = ((frame / DRAWINGS / LOOP) * 3 + chance(index, 4)) % 1
    if (life > 0.5) continue
    const x = chance(index, 1) * width - life * 40
    const y = ground + 6 + chance(index, 2) * deep + Math.sin(life * 14) * 3
    const [left, top] = [Math.round(x), Math.round(y)]
    dot(sheet, left, top, INK.glow)
    if (life < 0.12 || life > 0.38) continue
    for (const side of [-1, 1]) {
      dot(sheet, left + side, top, INK.pop)
      dot(sheet, left, top + side, INK.pop)
    }
  }
}

/** When each one falls, and where, in shares of the sky. */
const FALLS = [
  [1.4, 0.42, 0.1],
  [5.2, 0.16, 0.2],
  [8.9, 0.55, 0.05],
]

export function drawFallingStars(sheet: Sheet, { layout, frame }: Moment) {
  for (const [start, across, down] of FALLS) {
    const age = frame - Math.round(start * DRAWINGS)
    if (age < 0 || age > 9) continue
    const head = age * 5
    for (let step = 0; step < Math.min(head, 18); step++) {
      const isGone = age > 6 && step < (age - 6) * 6
      if (isGone) continue
      const x = Math.round(layout.width * across) - head + step
      const y = Math.round(layout.horizon * down) + ((head - step) >> 1)
      const ink = step < 4 ? INK.white : step < 11 ? INK.bright : INK.low
      dot(sheet, x, y, ink)
    }
  }
}
