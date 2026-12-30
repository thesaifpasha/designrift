import {
  TAU,
  accentOf,
  addLock,
  boneOf,
  disc,
  fill,
  inkOf,
  type Stage,
} from "./stage"

const FIBERS = 44

/** Scales across the whole picture, or as much of it as is there. */
export function drawHide(stage: Stage, shift: number) {
  const { ctx, width, height, palette } = stage
  const radius = Math.min(width, height) * 0.12
  const rows = Math.ceil(height / (radius * 0.8)) + 2
  const columns = Math.ceil(width / (radius * 2)) + 2
  const base = Math.floor(shift / (radius * 2))
  fill(stage, "primary")
  // From the bottom up, so every row lies on the one below it.
  for (let row = rows; row >= -1; row--) {
    for (const [token, scale, lift] of [
      ["chart-5", 1, 0],
      ["primary-active", 0.95, 0],
      ["primary", 0.95, 0.2],
      ["primary-hover", 0.6, 0.42],
    ] as const) {
      ctx.fillStyle = palette.colors[token]
      ctx.beginPath()
      for (let column = -1; column <= columns; column++) {
        const x = (column + base + (row % 2 ? 0.5 : 0)) * radius * 2 - shift
        const y = (row * 0.8 - lift) * radius
        ctx.moveTo(x + radius * scale, y)
        ctx.arc(x, y, radius * scale, 0, TAU)
      }
      ctx.fill()
    }
  }
}

export interface Look {
  /** 1 is a normal look, more is wide open, 0 is closed. */
  open: number
  /** Where it looks, from -1 to 1. */
  x: number
  y: number
  /** 0 is a slit and 1 is round. */
  pupil: number
  time: number
}

/** The size of the iris, which hers grows into. */
export const irisOf = ({ width, height }: Stage) =>
  Math.min(height * 0.36, width * 0.3)

/** One eye that fills the picture. */
export function drawGaze(stage: Stage, look: Look) {
  const { ctx, width, height, palette } = stage
  const iris = irisOf(stage)
  const [accent, bone, ink] = [
    accentOf(palette),
    boneOf(palette),
    inkOf(palette),
  ]
  const almond = (scale: number, open = look.open) => {
    const [half, up, down] = [
      iris * 2.05 * scale,
      iris * 1.52 * (open + (scale - 1) * 1.4),
      iris * 1.2 * (open + (scale - 1) * 1.4),
    ]
    const path = new Path2D()
    path.moveTo(-half, iris * 0.24)
    path.bezierCurveTo(
      -half * 0.55,
      -up,
      half * 0.35,
      -up * 1.12,
      half,
      -iris * 0.2
    )
    path.bezierCurveTo(
      half * 0.5,
      down * 0.95,
      -half * 0.45,
      down * 1.1,
      -half,
      iris * 0.24
    )
    path.closePath()
    return path
  }

  drawHide(stage, 0)
  ctx.save()
  ctx.translate(width / 2, height / 2)
  drawSpikes(stage, look, iris, accent)
  // Folds around the eye, the innermost one nearly black.
  fill(stage, "primary-active", almond(1.34))
  fill(stage, "chart-3", almond(1.2))
  fill(stage, ink, almond(1.08))
  const ball = almond(1)
  if (look.open > 0.02) {
    ctx.save()
    ctx.clip(ball)
    fill(stage, bone, ball)
    drawIris(stage, look, iris, accent, ink, bone)
    ctx.restore()
  }
  ctx.restore()
}

/** Also what her eye turns into. */
export function drawIris(
  stage: Stage,
  { x, y, pupil, time }: Omit<Look, "open">,
  iris: number,
  accent = accentOf(stage.palette),
  ink = inkOf(stage.palette),
  bone = boneOf(stage.palette)
) {
  const { ctx, palette } = stage
  ctx.save()
  ctx.translate(x * iris * 0.62, y * iris * 0.3)
  disc(stage, ink, 0, 0, iris * 1.05)
  disc(stage, accent, 0, 0, iris)
  // Fibers that open and close with the pupil.
  for (const [token, from, to, wide, offset] of [
    ["chart-4", 0.3, 0.94, 0.055, 0],
    ["chart-3", 0.22, 0.6, 0.045, 0.5],
  ] as const) {
    const path = new Path2D()
    for (let index = 0; index < FIBERS / 2; index++) {
      const angle = ((index + offset) / (FIBERS / 2)) * TAU
      const reach =
        to * (0.86 + 0.14 * Math.sin(index * 2.7 + time * 0.9)) - pupil * 0.04
      addLock(path, {
        x: Math.cos(angle) * iris * from,
        y: Math.sin(angle) * iris * from,
        angle,
        length: iris * (reach - from),
        width: iris * wide * 2.2,
      })
    }
    fill(stage, token, path)
  }
  // A slit with pointed ends that can grow round.
  const [half, tall] = [
    iris * (0.1 + pupil * 0.36),
    iris * (0.86 - pupil * 0.3),
  ]
  ctx.fillStyle = palette.colors[ink]
  ctx.beginPath()
  ctx.moveTo(0, -tall)
  ctx.bezierCurveTo(half * 1.3, -tall * 0.42, half * 1.3, tall * 0.42, 0, tall)
  ctx.bezierCurveTo(
    -half * 1.3,
    tall * 0.42,
    -half * 1.3,
    -tall * 0.42,
    0,
    -tall
  )
  ctx.fill()
  disc(stage, bone, iris * 0.4, -iris * 0.44, iris * 0.15)
  disc(stage, bone, iris * 0.18, -iris * 0.66, iris * 0.06)
  ctx.restore()
}

/** Spikes that grow from under the upper lid and move with it. */
function drawSpikes(
  stage: Stage,
  { open, time }: Look,
  iris: number,
  accent: string
) {
  const count = 7
  for (const [token, scale] of [
    ["chart-4", 1.16],
    [accent, 0.9],
  ] as const) {
    const path = new Path2D()
    for (let index = 0; index < count; index++) {
      const share = index / (count - 1)
      const side = share * 2 - 1
      const arch = 1 - side ** 2
      addLock(path, {
        x: side * iris * 1.95,
        y:
          iris *
          (0.3 - share * 0.44 - arch * (1.02 * Math.max(0.1, open) + 0.2)),
        angle:
          -Math.PI * 0.8 + share * 0.62 + Math.sin(time * 1.6 + index) * 0.03,
        length: iris * (0.95 + arch * 0.62) * scale,
        width: iris * 0.62 * scale,
        bend: 0.2,
      })
    }
    fill(stage, token, path)
  }
}
