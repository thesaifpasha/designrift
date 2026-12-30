import {
  CHILD,
  COUPLE,
  DRIVER,
  GIRL,
  GRANDPA,
  READER,
  SLEEPER,
  STANDING,
} from "./passengers"
import type { Moment } from "./scene"
import { CONTACT } from "./shore"
import { INK, box, dot, isDithered, sprite, stamp, type Sheet } from "./sheet"

const CAR = 112
const FLOOR = 36

interface Seat {
  who: Sheet
  /** From the back end of the car. */
  x: number
}

const FRONT: Seat[] = [
  { who: READER, x: 27 },
  { who: STANDING, x: 44 },
  { who: GIRL, x: 57 },
  { who: GRANDPA, x: 88 },
]
const BACK: Seat[] = [
  { who: COUPLE, x: 25 },
  { who: CHILD, x: 44 },
  { who: SLEEPER, x: 59 },
  { who: STANDING, x: 76 },
  { who: READER, x: 89 },
]

/** Left edge and width of the windows between the two doors. */
const PANES = [
  [25, 14],
  [41, 14],
  [57, 14],
  [87, 14],
]
const DOORS = [11, 74]

export function drawTrain(sheet: Sheet, moment: Moment) {
  const { layout, frame, dark } = moment
  const top = layout.ground - FLOOR
  const left = layout.front - CAR
  // The rails give each car a little push now and then.
  const bump = (offset: number) => ((frame + offset) % 36 < 2 ? 1 : 0)
  // The shadow below hides what grows behind the track.
  box(sheet, 0, layout.ground - 7, left + CAR - 2, 7, INK.near)
  drawCar(sheet, left - CAR - 3, top + bump(6), BACK, false, frame)
  drawCar(sheet, left, top + bump(0), FRONT, true, frame)
  box(sheet, left - 3, top + 6, 3, 22, INK.black)
  drawPantograph(sheet, left - 58, layout.ground - CONTACT, top)
  drawCat(sheet, left + 88, top + bump(0), frame)
  if (dark) {
    drawGlow(sheet, moment)
    drawHeadlight(sheet, moment)
  }
}

function drawCar(
  sheet: Sheet,
  x: number,
  y: number,
  seats: Seat[],
  isFront: boolean,
  frame: number
) {
  // The roof.
  box(sheet, x + 3, y - 1, CAR - 6, 1, INK.bright)
  box(sheet, x + 1, y, CAR - 2, 3, INK.dark)
  box(sheet, x, y + 2, CAR, 1, INK.black)
  for (const at of isFront ? [14, 48] : [14, 80]) {
    box(sheet, x + at, y - 5, 22, 4, INK.dark)
    box(sheet, x + at, y - 5, 22, 1, INK.bright)
    for (let slot = 3; slot < 20; slot += 3) {
      box(sheet, x + at + slot, y - 3, 1, 2, INK.black)
    }
  }
  // The body: a pale band with the windows, and the main color below.
  box(sheet, x, y + 3, CAR, 14, INK.bright)
  box(sheet, x, y + 17, CAR, 11, INK.train)
  box(sheet, x, y + 17, CAR, 1, INK.dark)
  box(sheet, x, y + 20, CAR, 1, INK.bright)
  box(sheet, x, y + 26, CAR, 2, INK.dark)
  for (const [at, wide] of PANES) drawPane(sheet, x + at, y + 4, wide)
  for (const at of DOORS) drawDoor(sheet, x + at, y)
  for (const { who, x: at } of seats) {
    const nod = who === GIRL && frame % 12 < 5 ? 1 : 0
    stampInside(sheet, who, x + at, y + 16 - who.height + nod, y + 16)
  }
  // A shine on the glass.
  for (const [at, wide] of PANES) {
    dot(sheet, x + at + wide - 2, y + 5, INK.white)
    dot(sheet, x + at + wide - 3, y + 5, INK.white)
    dot(sheet, x + at + wide - 2, y + 6, INK.white)
  }
  stamp(sheet, isFront ? NUMBERS[0] : NUMBERS[1], x + 43, y + 22)
  box(sheet, x + 2, y + 4, 7, 11, INK.black)
  box(sheet, x + 3, y + 5, 5, 9, INK.glow)
  if (isFront) drawCab(sheet, x, y)
  else {
    box(sheet, x + 104, y + 4, 6, 11, INK.black)
    box(sheet, x + 105, y + 5, 4, 9, INK.glow)
  }
  drawWheels(sheet, x, y, frame)
}

/** Painted on the side of each car. */
const NUMBERS = [
  sprite(`
bbb.bbb.b.b
..b.b.b.b.b
bbb.b.b.bbb
b...b.b...b
bbb.bbb...b`),
  sprite(`
bbb.bbb.bbb
..b.b.b...b
bbb.b.b..bb
b...b.b...b
bbb.bbb.bbb`),
]

function drawPane(sheet: Sheet, x: number, y: number, wide: number) {
  box(sheet, x - 1, y, wide + 2, 13, INK.black)
  box(sheet, x, y + 1, wide, 11, INK.glow)
}

/** Leaves out whatever would hang below the window. */
function stampInside(
  sheet: Sheet,
  picture: Sheet,
  x: number,
  y: number,
  bottom: number
) {
  const height = Math.min(picture.height, bottom - y)
  stamp(sheet, { ...picture, height }, x, y)
}

function drawDoor(sheet: Sheet, x: number, y: number) {
  box(sheet, x, y + 3, 11, 25, INK.black)
  for (const leaf of [1, 6]) {
    box(sheet, x + leaf, y + 4, 4, 24, INK.train)
    box(sheet, x + leaf, y + 5, 4, 10, INK.glow)
    box(sheet, x + leaf, y + 26, 4, 2, INK.dark)
  }
}

function drawCab(sheet: Sheet, x: number, y: number) {
  const nose = x + CAR
  box(sheet, nose - 9, y + 4, 8, 10, INK.black)
  box(sheet, nose - 8, y + 5, 7, 8, INK.glow)
  stampInside(sheet, DRIVER, nose - 8, y + 5, y + 13)
  // The front is a little rounded and carries the lamps.
  box(sheet, nose, y + 4, 1, 23, INK.dark)
  box(sheet, nose - 1, y - 1, 1, 2, INK.dark)
  box(sheet, nose - 1, y + 21, 2, 3, INK.white)
  box(sheet, nose - 3, y + 21, 2, 3, INK.black)
  box(sheet, nose - 2, y + 28, 5, 2, INK.black)
}

function drawWheels(sheet: Sheet, x: number, y: number, frame: number) {
  box(sheet, x, y + 28, CAR, 2, INK.black)
  box(sheet, x + 40, y + 30, 26, 3, INK.black)
  box(sheet, x + 41, y + 30, 24, 1, INK.dark)
  for (const at of [10, 23, 79, 92]) {
    for (let dy = -3; dy <= 3; dy++) {
      const half = [1, 2, 3, 3, 3, 2, 1][dy + 3]
      box(sheet, x + at - half, y + 32 + dy, half * 2 + 1, 1, INK.black)
    }
    box(sheet, x + at - 1, y + 31, 3, 3, INK.sea)
    dot(sheet, x + at, y + 32, INK.bright)
    const [dx, dy] = [
      [2, 0],
      [0, 2],
      [-2, 0],
      [0, -2],
    ][frame % 4]
    dot(sheet, x + at + dx, y + 32 + dy, INK.foam)
  }
  for (const at of [12, 81]) {
    box(sheet, x + at, y + 30, 10, 2, INK.dark)
    box(sheet, x + at + 1, y + 32, 8, 1, INK.black)
  }
}

function drawPantograph(sheet: Sheet, x: number, wire: number, top: number) {
  const height = top - 1 - wire
  const elbow = wire + Math.round(height * 0.55)
  for (const side of [0, 1]) {
    const at = x + side
    for (let y = wire; y < elbow; y++) {
      dot(sheet, at + Math.round((y - wire) * 0.9), y, INK.black)
    }
    for (let y = elbow; y < top; y++) {
      const back = Math.round((elbow - wire) * 0.9 - (y - elbow) * 1.1)
      dot(sheet, at + back, y, INK.black)
    }
  }
  box(sheet, x - 4, wire, 10, 1, INK.black)
}

/** It watches the sea from the roof, so we see its back. */
const CAT = sprite(`
.b...b.
.#b.#b.
.####b.
.####b.
.####b.
..###..
.####b.
.#####b
######b
######b
.#####.
`)

/** Where the tail runs, from its root to its tip, for each drawing. */
const TAILS = [
  "-1,0 -2,0 -3,-1 -3,-2 -3,-3 -3,-4 -4,-5 -5,-6 -6,-6",
  "-1,0 -2,0 -3,0 -4,-1 -5,-2 -5,-3 -6,-4 -7,-5 -8,-5",
  "-1,0 -2,0 -3,0 -4,0 -5,-1 -6,-1 -7,-2 -8,-3 -9,-3",
  "-1,0 -2,0 -3,0 -4,0 -5,0 -6,0 -7,0 -8,-1 -9,-2",
].map((path) => path.split(" ").map((point) => point.split(",").map(Number)))
const TAIL_ORDER = [0, 0, 0, 1, 2, 3, 3, 3, 2, 1, 1, 1]

function drawCat(sheet: Sheet, x: number, top: number, frame: number) {
  stamp(sheet, CAT, x, top - 1 - CAT.height)
  const drawing = TAILS[TAIL_ORDER[Math.floor(frame / 3) % TAIL_ORDER.length]]
  for (const [dx, dy] of drawing) {
    dot(sheet, x + dx, top - 2 + dy, INK.black)
    dot(sheet, x + dx, top - 3 + dy, INK.black)
  }
}

const LIT: Partial<Record<number, number>> = {
  [INK.near]: INK.leaf,
  [INK.black]: INK.near,
  [INK.deep]: INK.sea,
  [INK.sea]: INK.foam,
  [INK.leaf]: INK.foam,
}

function light(sheet: Sheet, x: number, y: number) {
  if (x < 0 || x >= sheet.width) return
  const at = y * sheet.width + x
  const ink = LIT[sheet.pixels[at]]
  if (ink !== undefined) sheet.pixels[at] = ink
}

/** What falls out of the windows onto the stones. */
function drawGlow(sheet: Sheet, { layout }: Moment) {
  for (const car of [layout.front - CAR, layout.front - CAR * 2 - 3]) {
    for (const [at, wide] of PANES) {
      for (let row = 2; row < 9; row++) {
        const slip = row >> 1
        for (let x = -slip; x < wide + slip; x++) {
          light(sheet, car + at + x, layout.ground + row)
        }
      }
    }
  }
}

/** A cone of dots ahead of the train. */
function drawHeadlight(sheet: Sheet, { layout }: Moment) {
  const { front, ground, width } = layout
  const lamp = ground - FLOOR + 22
  for (let x = front + 1; x < width; x++) {
    const away = x - front
    const from = Math.round(lamp - 1 - away * 0.1)
    const to = Math.round(lamp + 1 + away * 0.3)
    for (let y = from; y <= Math.min(to, ground + 6); y++) {
      if (isDithered(x, y, 0.95 - away / 90)) light(sheet, x, y)
    }
  }
}
