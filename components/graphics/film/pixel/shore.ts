import { traveled, type Moment } from "./scene"
import { INK, box, chance, dot, modulo, type Sheet } from "./sheet"

/** Pixels until the shore and the track come around again. */
const LENGTH = 1152
const POLES = 144

/** A sea wall with bushes, and the poles behind the track. */
export function drawShore(sheet: Sheet, { layout, time, frame }: Moment) {
  const { width, ground } = layout
  const shift = traveled(time, LENGTH)
  const top = ground - 9
  drawSpray(sheet, shift, top, width, frame)
  box(sheet, 0, top, width, 9, INK.near)
  box(sheet, 0, top, width, 1, INK.foam)
  box(sheet, 0, top + 1, width, 1, INK.sea)
  for (let x = -(shift % 24); x < width; x += 24) {
    box(sheet, x, top + 2, 1, 7, INK.black)
  }
  for (let x = -(shift % 32) - 32; x < width; x += 32) {
    const seed = Math.floor((x + shift) / 32) % (LENGTH / 32)
    if (chance(seed, 6) > 0.55) drawBush(sheet, x + 8, ground, seed)
  }
  drawWires(sheet, shift, ground, width)
}

/** Waves that break at the foot of the wall. */
function drawSpray(
  sheet: Sheet,
  shift: number,
  top: number,
  width: number,
  frame: number
) {
  for (let x = 0; x < width; x++) {
    const cell = Math.floor((x + shift) / 48) % (LENGTH / 48)
    const across = ((x + shift) % 48) / 48
    const swell = Math.sin(((frame / 36 + chance(cell, 2)) % 1) * Math.PI)
    const high = Math.sin(across * Math.PI) ** 0.7 * swell * 4 + 1
    for (let up = 1; up <= high; up++) {
      dot(sheet, x, top - up, up > high - 1.2 ? INK.white : INK.foam)
    }
  }
}

function drawBush(sheet: Sheet, x: number, ground: number, seed: number) {
  const puffs = [
    [0, 4],
    [7, 6],
    [14, 5],
  ]
  for (const [across, radius] of puffs) {
    for (let dy = -radius; dy <= 0; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > radius * radius + 1) continue
        const isLit = dx * 0.4 - dy > radius * 0.62
        dot(
          sheet,
          x + across + dx,
          ground - 4 + dy,
          isLit ? INK.leaf : INK.near
        )
      }
    }
    if (seed % 2) {
      box(sheet, x + across - 1, ground - radius - 1, 2, 2, INK.train)
      dot(sheet, x + across + 3, ground - radius + 1, INK.bright)
    }
  }
}

/** Wires that sag from one pole to the next: height at the pole, and how deep. */
const WIRES = [
  [87, 9],
  [83, 10],
  [76, 8],
  [57, 5],
]
/** The wire that feeds the train, above the rails. */
export const CONTACT = 50

function drawWires(sheet: Sheet, shift: number, ground: number, width: number) {
  for (let x = 0; x < width; x++) {
    const across = modulo(x + shift, POLES) / POLES
    for (const [high, sag] of WIRES) {
      const drop = Math.round(sag * 4 * across * (1 - across))
      dot(sheet, x, ground - high + drop, INK.black)
    }
    dot(sheet, x, ground - CONTACT, INK.black)
  }
  for (let x = -(shift % POLES); x < width + 12; x += POLES) {
    for (const part of [0.25, 0.5, 0.75]) {
      const at = x + Math.round(POLES * part)
      const drop = Math.round(5 * 4 * part * (1 - part))
      const top = ground - 57 + drop
      box(sheet, at, top, 1, ground - CONTACT - top, INK.black)
    }
    drawPole(sheet, x, ground)
  }
}

function drawPole(sheet: Sheet, x: number, ground: number) {
  box(sheet, x - 1, ground - 92, 3, 92, INK.black)
  box(sheet, x + 1, ground - 92, 1, 92, INK.dark)
  for (const [high, half] of [
    [88, 8],
    [84, 8],
    [77, 5],
  ]) {
    box(sheet, x - half, ground - high + 1, half * 2 + 1, 1, INK.black)
    for (const side of [-half, half]) {
      box(sheet, x + side, ground - high - 1, 1, 2, INK.bright)
    }
  }
  // A transformer, and the arm that holds the wire above the train.
  box(sheet, x + 2, ground - 73, 5, 8, INK.black)
  box(sheet, x + 5, ground - 72, 1, 6, INK.dark)
  box(sheet, x - 14, ground - 58, 14, 1, INK.black)
  box(sheet, x - 13, ground - 57, 1, 7, INK.black)
}

/** Stones, sleepers and the rails. */
export function drawTrack(sheet: Sheet, { layout, time }: Moment) {
  const { width, ground } = layout
  const shift = traveled(time, LENGTH)
  box(sheet, 0, ground, width, 9, INK.near)
  for (let x = -(shift % 9); x < width; x += 9) {
    box(sheet, x, ground + 1, 5, 2, INK.black)
    box(sheet, x, ground + 1, 5, 1, INK.dark)
  }
  for (let x = 0; x < width; x++) {
    for (let y = ground + 3; y < ground + 8; y++) {
      const stone = chance(((x + shift) % LENGTH) >> 1, y)
      if (stone > 0.8) dot(sheet, x, y, stone > 0.95 ? INK.foam : INK.sea)
    }
  }
  box(sheet, 0, ground, width, 1, INK.bright)
}
