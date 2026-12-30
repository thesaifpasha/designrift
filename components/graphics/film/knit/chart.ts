import {
  DOTS,
  FLAKE,
  FLAKES,
  HEARTS,
  HORSE,
  LINES,
  RIPPLES,
  STARS,
  TREE,
  WAVE,
  ZIGZAG,
} from "./sprites"

/** How many stitches a whole pattern has in each direction, before it repeats. */
export const CHART = 96
const LETTERS = ".#o@+*w~"

const rowsOf = (sprite: string) => sprite.trim().split("\n")

/** A piece of knitting that gets its patterns one after the other. */
class Cloth {
  #rows: string[][]

  constructor(ground: string) {
    this.#rows = Array.from({ length: CHART }, () => Array(CHART).fill(ground))
  }

  /** Puts a figure onto the ground, counted from the middle of the cloth. */
  stamp(sprite: string, x: number, y: number) {
    rowsOf(sprite).forEach((row, down) => {
      ;[...row].forEach((letter, right) => {
        if (letter !== ".")
          this.#rows[CHART / 2 + y + down][CHART / 2 + x + right] = letter
      })
    })
  }

  /** Repeats a band from edge to edge, with its first stitch in the middle. */
  #band(sprite: string, top: number) {
    const rows = rowsOf(sprite)
    rows.forEach((row, down) => {
      const target = this.#rows[top + down]
      if (!target) return
      const start = CHART / 2 - Math.floor(row.length / 2)
      for (let x = 0; x < CHART; x++)
        target[x] = row[(x - start + CHART * row.length) % row.length]
    })
    return rows.length
  }

  /** Bands on both sides of the picture in the middle, from the inside out. */
  frame(bands: string[], top: number, bottom: number) {
    let [above, below] = [CHART / 2 + top, CHART / 2 + bottom]
    for (const band of bands) {
      above -= rowsOf(band).length
      this.#band(band, above)
      below += this.#band(band, below)
    }
  }

  /** The numbers of the colors, row by row from the top. */
  get colors() {
    return this.#rows.flat().map((letter) => LETTERS.indexOf(letter))
  }
}

function horses() {
  const cloth = new Cloth(".")
  cloth.stamp(HORSE, -18, -15)
  for (const [x, y] of [
    [-30, -8],
    [18, -8],
  ])
    cloth.stamp(TREE, x, y)
  for (const [x, y] of [
    [-27, -15],
    [9, -14],
    [23, -15],
    [-43, -6],
    [-39, 6],
    [36, -8],
    [34, 5],
  ])
    cloth.stamp(FLAKE, x, y)
  cloth.frame([HEARTS, LINES, STARS, ZIGZAG], -16, 17)
  return cloth.colors
}

function waves() {
  const cloth = new Cloth("~")
  cloth.stamp(WAVE, -48, -16)
  cloth.frame([RIPPLES, FLAKES, DOTS, ZIGZAG, LINES], -16, 16)
  return cloth.colors
}

/** Both patterns in one small picture: the horse in red and the wave in green. */
export function drawCharts() {
  const [first, second] = [horses(), waves()]
  const picture = new ImageData(CHART, CHART)
  first.forEach((color, index) => {
    picture.data.set([color * 30, second[index] * 30, 0, 255], index * 4)
  })
  return picture
}
