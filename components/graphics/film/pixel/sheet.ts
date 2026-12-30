/** Numbers of the colors. The whole picture is made of these and nothing else. */
export const INK = {
  black: 0,
  zenith: 1,
  high: 2,
  middle: 3,
  low: 4,
  haze: 5,
  deep: 6,
  sea: 7,
  foam: 8,
  pearl: 9,
  near: 10,
  leaf: 11,
  dark: 12,
  train: 13,
  bright: 14,
  white: 15,
  glow: 16,
  pop: 17,
} as const

/** Nothing here, so whatever lies behind stays visible. */
export const EMPTY = 255

/** A picture made of color numbers. */
export interface Sheet {
  width: number
  height: number
  pixels: Uint8Array
}

export const createSheet = (width: number, height: number): Sheet => ({
  width,
  height,
  pixels: new Uint8Array(width * height).fill(EMPTY),
})

export function dot(sheet: Sheet, x: number, y: number, ink: number) {
  if (x < 0 || y < 0 || x >= sheet.width || y >= sheet.height) return
  sheet.pixels[y * sheet.width + x] = ink
}

export function box(
  sheet: Sheet,
  x: number,
  y: number,
  width: number,
  height: number,
  ink: number
) {
  const from = Math.max(0, x)
  const to = Math.min(sheet.width, x + width)
  if (to <= from) return
  const bottom = Math.min(sheet.height, y + height)
  for (let row = Math.max(0, y); row < bottom; row++) {
    const start = row * sheet.width
    sheet.pixels.fill(ink, start + from, start + to)
  }
}

export function line(
  sheet: Sheet,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  ink: number
) {
  const steps = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY), 1)
  for (let step = 0; step <= steps; step++) {
    const share = step / steps
    dot(
      sheet,
      Math.round(fromX + (toX - fromX) * share),
      Math.round(fromY + (toY - fromY) * share),
      ink
    )
  }
}

/** Which color number a letter in a drawing stands for. */
const LETTERS: Record<string, number> = {
  "#": INK.black,
  z: INK.zenith,
  h: INK.high,
  o: INK.middle,
  v: INK.low,
  a: INK.haze,
  e: INK.deep,
  s: INK.sea,
  f: INK.foam,
  r: INK.pearl,
  n: INK.near,
  l: INK.leaf,
  d: INK.dark,
  t: INK.train,
  b: INK.bright,
  w: INK.white,
  g: INK.glow,
  p: INK.pop,
}

/** Reads a drawing, one letter for each pixel. */
export function sprite(drawing: string): Sheet {
  const rows = drawing.split("\n").filter((row) => row.length > 0)
  const sheet = createSheet(
    Math.max(...rows.map((row) => row.length)),
    rows.length
  )
  rows.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      if (letter in LETTERS) dot(sheet, x, y, LETTERS[letter])
    })
  )
  return sheet
}

/** Puts one picture on top of another. */
export function stamp(sheet: Sheet, picture: Sheet, x: number, y: number) {
  const left = Math.max(0, -x)
  const right = Math.min(picture.width, sheet.width - x)
  const bottom = Math.min(picture.height, sheet.height - y)
  for (let row = Math.max(0, -y); row < bottom; row++) {
    const from = row * picture.width
    const to = (y + row) * sheet.width + x
    for (let column = left; column < right; column++) {
      const ink = picture.pixels[from + column]
      if (ink !== EMPTY) sheet.pixels[to + column] = ink
    }
  }
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

/** Whether a pixel belongs to the share of an area that gets the other color. */
export const isDithered = (x: number, y: number, share: number) =>
  share * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5

/** Chance from 0 to 1 that always comes out the same. */
export function chance(first: number, second = 0) {
  let value =
    Math.imul(first + 11, 374761393) + Math.imul(second + 7, 668265263)
  value = Math.imul(value ^ (value >>> 13), 1274126177)
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296
}

/** The remainder, for negative numbers as well. */
export const modulo = (value: number, length: number) =>
  ((value % length) + length) % length
