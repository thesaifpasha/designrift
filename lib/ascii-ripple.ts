import { GLYPHS, drawGlyphSheet, type Ink } from "./glyph-sheet"
import type { Origin } from "./theme-store"

/** Front to back. */
const INKS: Ink[] = [
  ["--highlight", 1],
  ["--primary", 1],
  ["--primary", 0.7],
  ["--chart-2", 0.6],
  ["--foreground", 0.28],
]

const LIFE_MS = 1300
/** Rapid clicks each send one. The oldest gives way, so the cost stays flat. */
const MOST_AT_ONCE = 4

interface Ripple extends Origin {
  start: number
  /** Distance to the corner farthest away. */
  reach: number
  sheet: HTMLCanvasElement
  /** Turns the arms of the swirl, so no two ripples look the same. */
  turn: number
}

let canvas: HTMLCanvasElement | undefined
let ripples: Ripple[] = []
let cell = { width: 0, height: 0 }

/**
 * Sends a swirl of characters in the current theme's colors out from a point,
 * like a drop falling into ink. Purely decorative: it lies on top, takes no
 * clicks, and the canvas is gone again as soon as the last ripple is.
 */
export function sendRipple({ x, y }: Origin) {
  if (!canvas) {
    canvas = document.createElement("canvas")
    canvas.ariaHidden = "true"
    canvas.style.cssText =
      "position:fixed;inset:0;width:100%;height:100%;z-index:100;pointer-events:none"
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = innerWidth * scale
    canvas.height = innerHeight * scale
    // About the same number of characters on a phone and on a 4K screen.
    const width = Math.max(9, Math.round(innerWidth / 130))
    cell = { width, height: Math.round(width * 1.55) }
    document.body.append(canvas)
    requestAnimationFrame(draw)
  }
  ripples = [
    ...ripples.slice(1 - MOST_AT_ONCE),
    {
      x,
      y,
      start: performance.now(),
      reach: Math.hypot(
        Math.max(x, innerWidth - x),
        Math.max(y, innerHeight - y)
      ),
      sheet: drawGlyphSheet(INKS, cell, canvas.width / innerWidth),
      turn: Math.random() * Math.PI * 2,
    },
  ]
}

function draw(now: number) {
  const context = canvas!.getContext("2d")!
  const scale = canvas!.width / innerWidth
  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.clearRect(0, 0, innerWidth, innerHeight)
  ripples = ripples.filter(({ start }) => now - start < LIFE_MS)
  for (const ripple of ripples) drawRipple(context, ripple, now)
  if (ripples.length > 0) {
    requestAnimationFrame(draw)
  } else {
    canvas!.remove()
    canvas = undefined
  }
}

function drawRipple(
  context: CanvasRenderingContext2D,
  { x, y, start, reach, sheet, turn }: Ripple,
  now: number
) {
  // The first frame can carry a timestamp from just before the click.
  const age = Math.max(0, now - start) / LIFE_MS
  const seconds = (age * LIFE_MS) / 1000
  const wobble = 30 + 150 * age
  const width = 130 + 400 * age
  const front = (reach + width + wobble) * (1 - (1 - age) ** 2.2)
  const fade = 1 - age ** 3
  const [glyphWidth, glyphHeight] = [
    sheet.width / GLYPHS.length,
    sheet.height / INKS.length,
  ]

  const outer = front + wobble
  const inner = Math.max(0, front - width - wobble)
  const firstRow = Math.max(0, Math.floor((y - outer) / cell.height))
  const lastRow = Math.min(
    Math.ceil(innerHeight / cell.height),
    Math.ceil((y + outer) / cell.height)
  )
  const columns = Math.ceil(innerWidth / cell.width)

  for (let row = firstRow; row <= lastRow; row++) {
    const dy = (row + 0.5) * cell.height - y
    if (Math.abs(dy) > outer) continue
    // Only the ring is worth visiting, not the calm water inside or around it.
    const far = Math.sqrt(outer * outer - dy * dy)
    const near = Math.abs(dy) < inner ? Math.sqrt(inner * inner - dy * dy) : 0
    const from = Math.max(0, Math.floor((x - far) / cell.width))
    const to = Math.min(columns, Math.ceil((x + far) / cell.width))
    const skipFrom = Math.ceil((x - near) / cell.width)
    const skipTo = Math.floor((x + near) / cell.width) - 1

    for (let column = from; column <= to; column++) {
      if (near > 0 && column >= skipFrom && column < skipTo) {
        column = skipTo
      }
      const dx = (column + 0.5) * cell.width - x
      const distance = Math.sqrt(dx * dx + dy * dy)
      const angle = Math.atan2(dy, dx)
      // Two sets of arms wound in opposite directions make the edge flow.
      const swirl =
        0.6 * Math.sin(angle * 4 + distance * 0.009 - seconds * 5 + turn) +
        0.4 * Math.sin(angle * 9 - distance * 0.014 + seconds * 7 - turn)
      const depth = (front + wobble * swirl - distance) / width
      if (depth <= 0 || depth >= 1) continue

      // Three crests, each lower than the one before.
      const crest = 0.5 + 0.5 * Math.cos(depth * Math.PI * 6)
      const strength = (1 - depth) * (0.35 + 0.65 * crest) * fade
      if (strength < 0.06) continue
      const glyph = Math.min(
        GLYPHS.length - 1,
        Math.floor(strength * GLYPHS.length)
      )
      const ink =
        depth < 0.09 ? 0 : Math.min(INKS.length - 1, 1 + Math.floor(depth * 4))
      context.drawImage(
        sheet,
        glyph * glyphWidth,
        ink * glyphHeight,
        glyphWidth,
        glyphHeight,
        column * cell.width,
        row * cell.height,
        cell.width,
        cell.height
      )
    }
  }
}
