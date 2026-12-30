import { createTexture } from "../gl"
import { TAU } from "../stage"

const SIZE = 1024

/** Chance that comes out the same on every visit. */
function createChance(seed: number) {
  let state = seed
  return (from = 0, to = 1) => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return from + (((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32) * (to - from)
  }
}

/** Draws once more on the opposite sides, so the sheet repeats without a seam. */
function tile(ctx: CanvasRenderingContext2D, path: Path2D) {
  for (const x of [-SIZE, 0, SIZE]) {
    for (const y of [-SIZE, 0, SIZE]) {
      ctx.setTransform(1, 0, 0, 1, x, y)
      ctx.stroke(path)
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

/** Long strands of mulberry bark, the reason why washi never looks like plain paper. */
function drawFibers(ctx: CanvasRenderingContext2D) {
  const chance = createChance(7)
  for (let index = 0; index < 560; index++) {
    const isLong = index % 9 === 0
    const length = isLong ? chance(150, 380) : chance(24, 110)
    let angle = chance(0, TAU)
    let [x, y] = [chance(0, SIZE), chance(0, SIZE)]
    const path = new Path2D()
    path.moveTo(x, y)
    let bend = chance(-0.25, 0.25)
    for (let part = 0; part < 7; part++) {
      const [fromX, fromY] = [x, y]
      x += (Math.cos(angle) * length) / 7
      y += (Math.sin(angle) * length) / 7
      const swing = chance(-0.1, 0.1) * length * 0.2
      path.quadraticCurveTo(
        (fromX + x) / 2 - Math.sin(angle) * swing,
        (fromY + y) / 2 + Math.cos(angle) * swing,
        x,
        y
      )
      bend += chance(-0.22, 0.22)
      angle += bend
    }
    ctx.strokeStyle = `rgb(255 0 0 / ${isLong ? chance(0.5, 0.95) : chance(0.15, 0.6)})`
    ctx.lineWidth = isLong ? chance(1.2, 2.6) : chance(0.6, 1.5)
    tile(ctx, path)
  }
}

/** Bits of dark bark that slipped through the sieve. */
function drawBark(ctx: CanvasRenderingContext2D) {
  const chance = createChance(5)
  for (let index = 0; index < 46; index++) {
    const [x, y] = [chance(0, SIZE), chance(0, SIZE)]
    const angle = chance(0, TAU)
    const length = chance(3, 13)
    const path = new Path2D()
    path.moveTo(x, y)
    path.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length)
    ctx.strokeStyle = `rgb(255 0 0 / ${chance(0.6, 1)})`
    ctx.lineWidth = chance(1.6, 3.6)
    tile(ctx, path)
  }
}

/** The year rings of a cherry plank, cut lengthwise, bending around two knots. */
function drawWood(ctx: CanvasRenderingContext2D) {
  const chance = createChance(23)
  const knots = [
    { x: 260, y: 330, size: 46 },
    { x: 770, y: 800, size: 62 },
  ]
  for (let base = 0; base < SIZE; base += chance(3, 9)) {
    const path = new Path2D()
    for (let x = 0; x <= SIZE; x += 16) {
      const turn = (x / SIZE) * TAU
      const level = (base / SIZE) * TAU
      let y =
        base +
        Math.sin(turn + Math.sin(level) * 1.4) * 11 +
        Math.sin(turn * 3 + Math.cos(level) * 2) * 3.5
      for (const knot of knots) {
        const away = base - knot.y
        const near = Math.exp(-(((x - knot.x) / (knot.size * 2.1)) ** 2))
        const push = Math.exp(-Math.abs(away) / (knot.size * 1.5))
        y += Math.sign(away) * knot.size * 0.7 * near * push
      }
      path.lineTo(x, y)
    }
    ctx.strokeStyle = `rgb(0 255 0 / ${chance(0.12, 0.85) * chance(0.4, 1)})`
    ctx.lineWidth = chance(0.8, 3.4)
    tile(ctx, path)
  }
}

/** Tiny spots where the ink did not reach the paper. */
function drawSpecks(ctx: CanvasRenderingContext2D) {
  const chance = createChance(41)
  for (let index = 0; index < 30000; index++) {
    ctx.fillStyle = `rgb(0 0 255 / ${chance(0.15, 0.9)})`
    const size = chance(0.8, 2.4)
    ctx.fillRect(
      chance(0, SIZE - size),
      chance(0, SIZE - size),
      size,
      size * chance(0.6, 1.2)
    )
  }
}

/** Fibers in red, wood in green and specks in blue. Drawn here, so nothing loads. */
export function createPaper() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext("2d", { alpha: false })!
  ctx.globalCompositeOperation = "lighter"
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  drawFibers(ctx)
  drawBark(ctx)
  drawWood(ctx)
  drawSpecks(ctx)
  return createTexture(canvas, { repeat: true, mipmaps: true })
}
