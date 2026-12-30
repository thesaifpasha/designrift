import figure from "./girl.json"
import { TAU, accentOf, clamp, popsOf, type Point, type Stage } from "./stage"

/*
 * She was traced from a 3D figure by the VRoid project, see
 * THIRD_PARTY_NOTICES.md. Every point of her still knows how far it is from us,
 * so she can turn her head like a solid body, although all of her is flat.
 */

/** The only colors that no theme changes: a person keeps their skin. */
const SKIN = {
  base: "#ffe8dc",
  shade: "#f8c6b5",
  blush: "#ff8d92",
  crease: "#c77a6d",
  line: "#3b1c2c",
  white: "#ffffff",
}

export type Mood = keyof typeof figure.faces
type Mouth = keyof typeof figure.mouths

export interface GirlPose {
  /** Where the middle of her face is, and how large one unit is. */
  x: number
  y: number
  scale: number
  time: number
  /** Turning her head, in radians. */
  yaw: number
  pitch: number
  roll: number
  /** Her eyes as we see them. */
  left: Mood
  right: Mood
  mouth: Mouth
  /** Where she looks, from -1 to 1. */
  gaze: number
}

/** The points of a closed shape: x, y and z of each, first one start, then curves. */
type Shape = Float32Array

/** How many steps the file has for one unit. */
const STEPS = 5

/** In the file, every point is counted from the one before it. */
function read(text: string | undefined): Shape[] {
  if (!text) return []
  const numbers = text.split(" ").map(Number)
  const shapes: Shape[] = []
  for (let at = 0; at < numbers.length;) {
    const shape = new Float32Array((numbers[at++] * 3 + 1) * 3)
    const last = [0, 0, 0]
    for (let index = 0; index < shape.length; index++) {
      last[index % 3] += numbers[at++]
      shape[index] = last[index % 3] / STEPS
    }
    shapes.push(shape)
  }
  return shapes
}

const readAll = <Name extends string>(texts: Partial<Record<Name, string>>) =>
  Object.fromEntries(
    Object.entries(texts).map(([name, text]) => [name, read(text as string)])
  ) as Partial<Record<Name, Shape[]>>

type Layer = "base" | "shade" | "shine" | "dark" | "mint" | "pale"

interface Part {
  kind: string
  layers: Partial<Record<Layer, Shape[]>>
  /** Where a strand of hair begins, and how far down it reaches. */
  top: number
  length: number
}

/** Unpacked on first use. */
let known: ReturnType<typeof unpack> | undefined

function unpack() {
  const parts = figure.parts.map(({ kind, ...texts }): Part => {
    const layers = readAll<Layer>(texts)
    const heights = layers.base!.flatMap((shape) =>
      [...shape].filter((_, index) => index % 3 === 1)
    )
    const top = Math.min(...heights)
    return { kind, layers, top, length: Math.max(...heights) - top }
  })
  const faces = Object.fromEntries(
    Object.entries(figure.faces).map(([mood, { left, right }]) => [
      mood,
      { left: readAll<EyePart>(left), right: readAll<EyePart>(right) },
    ])
  ) as Record<Mood, Record<"left" | "right", EyeShapes>>
  const mouths = {
    calm: read(figure.mouths.calm),
    cool: read(figure.mouths.cool),
  } satisfies Record<Mouth, Shape[]>
  return { parts, faces, mouths }
}

type EyePart = "open" | "lash" | "crease" | "brow"
type EyeShapes = Partial<Record<EyePart, Shape[]>>

const [NECK_X, NECK_Y, NECK_Z] = figure.neck
/** How far away we stand, in units. Closer makes her face larger than her ears. */
const DISTANCE = 1150

/** Turns points around the neck and lays them flat. */
function lens(yaw: number, pitch: number) {
  const [sinYaw, cosYaw] = [Math.sin(yaw), Math.cos(yaw)]
  const [sinPitch, cosPitch] = [Math.sin(pitch), Math.cos(pitch)]
  return (
    x: number,
    y: number,
    z: number
  ): [x: number, y: number, size: number] => {
    const [fromX, fromY, fromZ] = [x - NECK_X, y - NECK_Y, z - NECK_Z]
    const across = fromX * cosYaw + fromZ * sinYaw
    const ahead = fromZ * cosYaw - fromX * sinYaw
    const down = fromY * cosPitch + ahead * sinPitch
    const near = ahead * cosPitch - fromY * sinPitch
    const size = DISTANCE / (DISTANCE - near)
    return [NECK_X + across * size, NECK_Y + down * size, size]
  }
}

type Lens = ReturnType<typeof lens>

/** @param sway Moves a point aside, depending on how far down it is. */
function flatten(
  shapes: Shape[] | undefined,
  look: Lens,
  sway?: (y: number) => number
) {
  const path = new Path2D()
  for (const shape of shapes ?? []) {
    const at = (index: number) => {
      const [x, y, z] = [shape[index], shape[index + 1], shape[index + 2]]
      return look(sway ? x + sway(y) : x, y, z)
    }
    const [startX, startY] = at(0)
    path.moveTo(startX, startY)
    for (let index = 3; index < shape.length; index += 9) {
      const [ax, ay] = at(index)
      const [bx, by] = at(index + 3)
      const [x, y] = at(index + 6)
      path.bezierCurveTo(ax, ay, bx, by, x, y)
    }
    path.closePath()
  }
  return path
}

type Flat<Shapes> = { [Name in keyof Shapes]?: Path2D }

const flattenAll = <Shapes extends object>(
  shapes: Shapes,
  look: Lens,
  sway?: (y: number) => number
) =>
  Object.fromEntries(
    Object.entries(shapes).map(([name, list]) => [
      name,
      flatten(list, look, sway),
    ])
  ) as Flat<Shapes>

/** One moment of her, ready to be painted in any color and size. */
interface Moment {
  key: string
  parts: { kind: string; layers: Flat<Part["layers"]> }[]
  outline: Path2D
  left: Flat<EyeShapes>
  right: Flat<EyeShapes>
  mouth: Path2D
  irises: Iris[]
  look: Lens
}

interface Iris extends Point {
  width: number
  height: number
}

let latest: Moment | undefined

const isHair = (kind: string) => kind === "hairA" || kind === "hairB"

/** Many screens show the same moment, so it is only worked out once. */
function momentOf(pose: GirlPose): Moment {
  const { time, yaw, pitch, left, right, mouth, gaze } = pose
  const key = [time, yaw, pitch, left, right, mouth, gaze].join(" ")
  if (latest?.key === key) return latest
  known ??= unpack()
  const { faces, mouths } = known
  const head = lens(yaw, pitch)
  const body = lens(0, 0)
  const outline = new Path2D()
  const parts = known.parts.map(({ kind, layers, top, length }, index) => {
    const isBody = kind === "body" || kind === "cloth"
    // Only the tips move in the air, each strand in its own rhythm.
    const breeze =
      Math.sin(time * 1.7 + index * 0.35) * 2.6 +
      Math.sin(time * 3.1 + index * 0.8) * 1.1
    const sway = isHair(kind)
      ? (y: number) => breeze * clamp((y - top) / length) ** 2
      : undefined
    const flat = flattenAll(layers, isBody ? body : head, sway)
    outline.addPath(flat.base!)
    return { kind, layers: flat }
  })
  const irises = figure.irises.map(([x, y, z, rx, ry]): Iris => {
    const [flatX, flatY, size] = head(x + gaze * 5, y, z)
    return {
      x: flatX,
      y: flatY,
      width: rx * size * 0.92,
      height: ry * size * 0.88,
    }
  })
  return (latest = {
    key,
    parts,
    outline,
    left: flattenAll(faces[left].left, head),
    right: flattenAll(faces[right].right, head),
    mouth: flatten(mouths[mouth], head),
    irises,
    look: head,
  })
}

const placeOf = ({ x, y, scale, roll }: GirlPose) =>
  new DOMMatrix()
    .translate(x, y)
    .scale(scale)
    .translate(NECK_X, NECK_Y)
    .rotate((roll * 360) / TAU)
    .translate(-NECK_X, -NECK_Y)

/** The eye that stays open when she winks, and how large its iris is. */
export function eyeOf(pose: GirlPose) {
  const [, iris] = momentOf(pose).irises
  const { x, y } = placeOf(pose).transformPoint(iris)
  return { x, y, radius: iris.height * pose.scale }
}

export function drawGirl(stage: Stage, pose: GirlPose) {
  const { ctx, palette } = stage
  const { colors, dark } = palette
  const moment = momentOf(pose)
  const [pop, zap] = popsOf(palette)
  const ink = dark ? colors.background : colors.foreground
  const shell = dark ? colors["chart-5"] : colors.card
  const accent = colors[accentOf(palette)]
  const grounds: Record<string, string> = {
    hairA: colors.primary,
    hairB: accent,
    cap: colors["primary-active"],
    face: SKIN.base,
    body: SKIN.base,
    ear: ink,
    cloth: ink,
  }
  const pen = createPen(ctx, ink)
  const { a, b, c, d, e, f } = placeOf(pose)
  ctx.save()
  ctx.transform(a, b, c, d, e, f)
  ctx.lineJoin = "round"
  // An edge of paper around all of her, as on a sticker, and a strong contour.
  pen.line(moment.outline, 17, shell)
  pen.line(moment.outline, 5.5)
  for (const { kind, layers } of moment.parts) {
    const hair = isHair(kind)
    pen.fill(grounds[kind], layers.base)
    if (hair) pen.fill(ink, layers.shade, 0.2)
    else pen.fill(SKIN.shade, layers.shade)
    pen.fill(SKIN.white, layers.shine, 0.45)
    if (kind === "face") drawBlush(pen, moment)
    pen.fill(ink, layers.dark)
    pen.fill(kind === "cloth" ? accent : zap, layers.mint)
    pen.fill(shell, layers.pale)
    pen.line(layers.base, hair ? 1.3 : 2.4)
    if (kind === "face") {
      drawMouth(pen, moment)
      drawEye(pen, moment.left, moment.irises[0], colors.primary, pop)
      drawEye(pen, moment.right, moment.irises[1], accent, pop)
    }
  }
  ctx.restore()
}

type Pen = ReturnType<typeof createPen>

function createPen(ctx: CanvasRenderingContext2D, ink: string) {
  return {
    ctx,
    ink,
    fill(color: string, path?: Path2D, alpha = 1) {
      if (!path) return
      ctx.globalAlpha = alpha
      ctx.fillStyle = color
      ctx.fill(path)
      ctx.globalAlpha = 1
    },
    line(path: Path2D | undefined, width: number, color = ink) {
      if (!path) return
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke(path)
    },
    oval(color: string, { x, y, width, height }: Iris, alpha = 1) {
      ctx.globalAlpha = alpha
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.ellipse(x, y, width, height, 0, 0, TAU)
      ctx.fill()
      ctx.globalAlpha = 1
    },
  }
}

function drawBlush({ oval }: Pen, { look }: Moment) {
  for (const [x, y, z, width] of [
    [-82, 48, 66, 11],
    [28, 52, 86, 17],
  ]) {
    const [flatX, flatY] = look(x, y, z)
    oval(SKIN.blush, { x: flatX, y: flatY, width, height: 7 }, 0.3)
    oval(
      SKIN.blush,
      { x: flatX, y: flatY, width: width * 0.62, height: 4.2 },
      0.32
    )
  }
}

function drawMouth({ ctx, fill }: Pen, { mouth, look }: Moment) {
  fill(SKIN.line, mouth)
  // The nose is hardly more than a hint.
  const [x, y] = look(-47.5, 53, 112)
  ctx.strokeStyle = SKIN.crease
  ctx.lineWidth = 1.7
  ctx.lineCap = "round"
  ctx.beginPath()
  ctx.moveTo(x - 0.4, y)
  ctx.quadraticCurveTo(x - 2.6, y + 3.4, x + 1.4, y + 4.4)
  ctx.stroke()
}

function drawEye(
  { ctx, ink, fill, line, oval }: Pen,
  { open, lash, crease, brow }: Flat<EyeShapes>,
  iris: Iris,
  color: string,
  glow: string
) {
  if (open) {
    const { x, y, width, height } = iris
    /** An oval inside the iris, with sizes and places in shares of it. */
    const inside = (
      tone: string,
      size: [number, number],
      [dx, dy]: [number, number] = [0, 0],
      alpha = 1
    ) =>
      oval(
        tone,
        {
          x: x + dx * width,
          y: y + dy * height,
          width: size[0] * width,
          height: size[1] * height,
        },
        alpha
      )
    fill(SKIN.white, open)
    ctx.save()
    ctx.clip(open)
    inside(ink, [1, 1])
    inside(color, [0.87, 0.89])
    // Dark above, bright below: this is what makes eyes shine.
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(x, y, width * 0.87, height * 0.89, 0, 0, TAU)
    ctx.clip()
    inside(ink, [1.1, 0.8], [0, -0.62], 0.42)
    inside(glow, [0.62, 0.36], [0, 0.6], 0.85)
    ctx.restore()
    inside(ink, [0.3, 0.46], [0, 0.02])
    inside(SKIN.white, [0.34, 0.27], [-0.4, -0.38])
    inside(SKIN.white, [0.15, 0.13], [0.42, 0.42])
    // The lid throws a shadow on all of it.
    ctx.globalAlpha = 0.16
    line(open, 8, SKIN.line)
    ctx.globalAlpha = 1
    ctx.restore()
  }
  fill(SKIN.crease, crease)
  fill(SKIN.line, lash)
  fill(SKIN.line, brow, 0.7)
}
