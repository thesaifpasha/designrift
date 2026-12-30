import {
  TAU,
  accentOf,
  fraction,
  isBright,
  pathOf,
  popsOf,
  type Stage,
} from "./stage"

type Tone = "ink" | "first" | "second" | "pale" | "paper" | "pop" | "zap"

type Sign =
  | "rift"
  | "stripes"
  | "flower"
  | "moon"
  | "star"
  | "stars"
  | "rings"
  | "bolt"
  | "dots"
  | "heart"

type Block = [
  x: number,
  y: number,
  width: number,
  height: number,
  tone: Tone,
  sign?: Sign,
]

/** On a board of 16 by 9. She stands in front of the gap. */
const BLOCKS: Block[] = [
  [0, 0, 2, 3, "first", "rift"],
  [2, 0, 3, 1, "pop", "stripes"],
  [5, 0, 1, 1, "paper", "star"],
  [6, 0, 2, 2, "second", "flower"],
  [2, 1, 2, 2, "ink", "moon"],
  [4, 1, 2, 2, "zap", "bolt"],
  [0, 3, 1, 1, "zap"],
  [1, 3, 2, 1, "second", "dots"],
  [3, 3, 2, 2, "first", "star"],
  [0, 4, 3, 3, "paper", "rings"],
  [0, 7, 2, 2, "second", "heart"],
  [2, 7, 3, 2, "ink", "stars"],
  [3, 5, 2, 2, "pop", "flower"],
  [8, 0, 1, 2, "pale"],
  [9, 0, 2, 1, "paper", "dots"],
  [11, 0, 2, 2, "ink", "heart"],
  [13, 0, 3, 2, "second", "stripes"],
  [9, 1, 2, 2, "first"],
  [11, 2, 1, 2, "zap"],
  [12, 2, 2, 2, "pop", "bolt"],
  [14, 2, 2, 3, "first", "moon"],
  [9, 3, 2, 2, "zap", "heart"],
  [11, 4, 3, 1, "paper", "stripes"],
  [9, 5, 2, 2, "first", "rings"],
  [11, 5, 2, 2, "ink", "star"],
  [13, 5, 3, 2, "zap", "rings"],
  [9, 7, 2, 2, "paper", "flower"],
  [11, 7, 2, 2, "second", "dots"],
  [13, 7, 3, 2, "pop", "stars"],
]

/** What a block changes into and back from. */
const PARTNERS: Record<Tone, Tone> = {
  ink: "first",
  first: "paper",
  paper: "second",
  second: "pop",
  pop: "ink",
  zap: "pale",
  pale: "zap",
}

/** Where a new color comes from. */
const SIDES = [
  [1, 0],
  [0, -1],
  [-1, 0],
  [0, 1],
]

/** Seconds from one beat to the next. */
export const BEAT = 0.5

/** 1 on every beat, and back at 0 before the next one. */
const kick = (time: number) => (1 - fraction(time / BEAT)) ** 2.4

/** A wall of blocks and signs that changes to a beat. */
export function drawWall({ ctx, width, height, palette }: Stage, time: number) {
  const { colors, dark } = palette
  const [pop, zap] = popsOf(palette)
  const tones: Record<Tone, string> = {
    ink: dark ? colors.background : colors.foreground,
    first: colors.primary,
    second: colors[accentOf(palette)],
    pale: colors["chart-4"],
    paper: dark ? colors["chart-5"] : colors.card,
    pop,
    zap,
  }
  // Tall pictures get the board turned on its side.
  const tall = height > width
  const [columns, rows] = tall ? [9, 16] : [16, 9]
  const cell = Math.max(width / columns, height / rows)
  ctx.save()
  ctx.translate((width - cell * columns) / 2, (height - cell * rows) / 2)
  ctx.scale(cell, cell)
  ctx.fillStyle = tones.ink
  ctx.fillRect(0, 0, columns, rows)
  BLOCKS.forEach(([left, top, across, down, tone, sign], index) => {
    const [x, y, w, h] = tall
      ? [top, left, down, across]
      : [left, top, across, down]
    // Every block changes every eight beats, but they take turns.
    const turns = time / BEAT / 8 + ((index * 5) % 8) / 8
    const pair = [tone, PARTNERS[tone]]
    if (Math.floor(turns) % 2) pair.reverse()
    const [now, before] = pair.map((name) => tones[name])
    const away = (1 - Math.min(1, (fraction(turns) * 8 * BEAT) / 0.32)) ** 3
    ctx.save()
    ctx.beginPath()
    ctx.rect(x + 0.04, y + 0.04, w - 0.08, h - 0.08)
    ctx.clip()
    if (away > 0) {
      ctx.fillStyle = before
      ctx.fillRect(x, y, w, h)
      const [dx, dy] = SIDES[index % 4]
      ctx.translate(dx * w * away, dy * h * away)
    }
    ctx.fillStyle = now
    ctx.fillRect(x, y, w, h)
    if (sign) {
      const short = Math.min(w, h)
      ctx.translate(x + w / 2, y + h / 2)
      ctx.scale(short, short)
      const mark = tones[isBright(now) ? "ink" : "paper"]
      drawSign(ctx, sign, mark, now, w / short, h / short, time + index)
    }
    ctx.restore()
  })
  ctx.restore()
}

/** Centered on the origin. The shorter side of the block is 1 long. */
function drawSign(
  ctx: CanvasRenderingContext2D,
  sign: Sign,
  mark: string,
  ground: string,
  wide: number,
  tall: number,
  time: number
) {
  const beat = 1 + kick(time) * 0.09
  const dot = (x: number, y: number, radius: number) => {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, TAU)
    ctx.fill()
  }
  const star = (x: number, y: number, size: number) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size / 15, size / 15)
    ctx.fill(pathOf(STAR))
    ctx.restore()
  }
  ctx.fillStyle = mark
  switch (sign) {
    case "rift":
      // The name in Japanese: RI, FU, TO.
      ctx.scale(tall / 3.3, tall / 3.3)
      KANA.forEach((letter, index) => {
        ctx.save()
        ctx.translate(0, (index - 1) * 1.02)
        ctx.fill(pathOf(letter))
        ctx.restore()
      })
      break
    case "stripes":
      for (let index = 0; index < tall * 4; index++) {
        const y = (index / 4 + time * 0.12) % tall
        ctx.fillRect(-wide / 2, y - tall / 2, wide, 0.11)
        // One that leaves below comes back above.
        ctx.fillRect(-wide / 2, y - tall * 1.5, wide, 0.11)
      }
      break
    case "flower":
      for (let index = 0; index < 6; index++) {
        const angle = (index / 6) * TAU + time * 0.5
        dot(Math.cos(angle) * 0.21, Math.sin(angle) * 0.21, 0.135)
      }
      ctx.fillStyle = ground
      dot(0, 0, 0.09)
      break
    case "moon":
      dot(0, 0, 0.36)
      ctx.fillStyle = ground
      dot(0.15 + Math.sin(time * 0.5) * 0.05, -0.06, 0.29)
      break
    case "star":
      ctx.rotate(Math.sin(time * 1.2) * 0.3)
      star(0, 0.02, 0.34 * beat)
      break
    case "stars":
      star(-0.42, -0.14, 0.2 * beat)
      star(0.04, 0.16, 0.14)
      star(0.44, -0.18, 0.17 * beat)
      break
    case "rings":
      // They keep growing from the middle, like sound.
      for (let index = 6; index >= 0; index--) {
        const grown = index + fraction(time / BEAT / 2) * 2
        ctx.fillStyle = index % 2 ? ground : mark
        dot(0, 0, Math.min(0.44, grown * 0.088))
      }
      break
    case "bolt":
      ctx.fill(pathOf(BOLT))
      break
    case "dots": {
      const [columns, rows] = [wide, tall].map((side) =>
        Math.round((side / 0.27 - 1) / 2)
      )
      for (let x = -columns; x <= columns; x++) {
        for (let y = -rows; y <= rows; y++) {
          dot(x * 0.27, y * 0.27, 0.062 * beat * beat)
        }
      }
      break
    }
    case "heart":
      ctx.scale(beat, beat)
      ctx.fill(pathOf(HEART))
  }
}

const STAR =
  "M0 -15L4.4 -5L15 -4.5L6.7 2.4L9.3 13L0 7L-9.3 13L-6.7 2.4L-15 -4.5L-4.4 -5Z"

const BOLT = "M0.1 -0.42L-0.24 0.08L-0.02 0.08L-0.12 0.42L0.24 -0.1L0.02 -0.1Z"

const HEART =
  "M0 -0.16C-0.1 -0.38 -0.42 -0.32 -0.4 -0.06C-0.38 0.16 -0.14 0.26 0 0.4C0.14 0.26 0.38 0.16 0.4 -0.06C0.42 -0.32 0.1 -0.38 0 -0.16Z"

/** Heavy letters, one unit high. */
const KANA = [
  "M-0.32 -0.42L-0.14 -0.42L-0.14 0.1L-0.32 0.1ZM0.14 -0.44L0.33 -0.44L0.33 0C0.33 0.26 0.18 0.4 -0.1 0.46L-0.18 0.3C0.04 0.25 0.14 0.17 0.14 0Z",
  "M-0.38 -0.4L0.38 -0.4C0.38 0.06 0.16 0.34 -0.2 0.44L-0.29 0.28C-0.02 0.2 0.14 0.02 0.18 -0.23L-0.38 -0.23Z",
  "M-0.18 -0.45L0 -0.45L0 -0.16L0.36 0.02L0.28 0.18L0 0.04L0 0.45L-0.18 0.45Z",
]
