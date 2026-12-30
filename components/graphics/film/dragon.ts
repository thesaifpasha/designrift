import {
  TAU,
  accentOf,
  addLock,
  boneOf,
  inkOf,
  pathOf,
  clamp,
  fill,
  mix,
  taper,
  type Point,
  type Stage,
} from "./stage"
import type { Track } from "./track"

/** Sections of the body, from the neck to the tip of the tail. */
const SECTIONS = 120

export interface Pose {
  track: Track
  /** How far the head has come on its way. */
  head: number
  /** From neck to tail. */
  length: number
  /** Half the thickness of the chest. */
  size: number
  time: number
  /** How far the mouth is open, from 0 to 1. */
  jaw?: number
  /** Draws what comes out of the mouth: from the origin to the right. */
  breath?: () => void
  /** Which part to draw, when something stands between two of them. */
  part?: (distance: number) => boolean
}

interface Section extends Point {
  /** Towards the head. */
  angle: number
  radius: number
  distance: number
}

/** Slim at the neck, strong in the chest, and then a long way to nothing. */
function thickness(share: number) {
  const chest = 0.66 + 0.34 * Math.sin(clamp(share / 0.3) * Math.PI * 0.5)
  return chest * (1 - share ** 1.7) ** 0.9 + 0.05
}

function spineOf(
  { track, head, length, size, time }: Pose,
  sections = SECTIONS
): Section[] {
  const points = Array.from({ length: sections + 2 }, (_, index) => {
    const share = index / SECTIONS
    const distance = head - share * length
    const here = track.at(distance)
    const ahead = track.at(distance + size * 0.2)
    const angle = Math.atan2(ahead.y - here.y, ahead.x - here.x)
    // It swims: a wave runs down the body and grows towards the tail.
    const sway =
      Math.sin(share * 13 - time * 5.2) * size * (0.12 + share * 0.95)
    return {
      x: here.x - Math.sin(angle) * sway,
      y: here.y + Math.cos(angle) * sway,
      distance,
      share,
    }
  })
  return points.slice(0, -1).map((point, index) => {
    const next = points[index + 1]
    return {
      ...point,
      angle: Math.atan2(point.y - next.y, point.x - next.x),
      radius: size * thickness(point.share),
    }
  })
}

/** Aside from the spine: -1 is the back, 1 the belly. */
const beside = ({ x, y, angle, radius }: Section, side: number): Point => ({
  x: x - Math.sin(angle) * radius * side,
  y: y + Math.cos(angle) * radius * side,
})

function band(from: Section, to: Section, inner: number, outer: number) {
  const path = new Path2D()
  const corners = [
    beside(from, inner),
    beside(from, outer),
    beside(to, outer),
    beside(to, inner),
  ]
  corners.forEach(({ x, y }, index) =>
    index ? path.lineTo(x, y) : path.moveTo(x, y)
  )
  path.closePath()
  return path
}

/** One unit of the head, which is drawn about 200 units long. */
export const headScale = (size: number) => size / 44

export function drawDragon(stage: Stage, pose: Pose) {
  const { ctx } = stage
  const { size, time, jaw = 0, breath, part = () => true } = pose
  const accent = accentOf(stage.palette)
  const spine = spineOf(pose)

  if (part(spine[SECTIONS].distance)) drawTail(stage, spine, size, time)

  for (let index = SECTIONS - 1; index >= 0; index--) {
    const here = spine[index]
    if (!part(here.distance)) continue
    // Reaches a little under the next one, so no gap shows between them.
    const behind = spine[Math.min(SECTIONS, index + 2)]
    const share = index / SECTIONS
    const leg = LEGS.includes(index)

    if (leg) drawLeg(stage, here, size, time, index, true)
    if (index % 4 === 0 && share > 0.05 && share < 0.97) {
      const flame = new Path2D()
      addLock(flame, {
        ...beside(here, -0.72),
        angle:
          here.angle - Math.PI * 0.74 + Math.sin(time * 4 - index * 0.4) * 0.14,
        length:
          here.radius * (1.35 + 0.35 * Math.sin(index * 1.7)) + size * 0.12,
        width: here.radius * 0.95,
        bend: 0.28,
      })
      fill(stage, index % 8 === 0 ? accent : "chart-4", flame)
    }

    fill(stage, "primary", band(here, behind, -1, 1))
    // What lies further back is covered by nothing from here on: the plates of
    // the belly, with the body showing in between, and the scales.
    if (index + 3 <= SECTIONS && index % 3 !== 0) {
      const [from, to] = [spine[index + 2], spine[index + 3]]
      fill(stage, bellyOf(stage), band(from, to, 0.44, 0.96))
    }
    const row = index + 3
    if (row % 3 === 0 && row < SECTIONS - 6) drawScales(stage, spine[row], row)
    if (leg) drawLeg(stage, here, size, time, index, false)
  }

  const [neck] = spine
  if (!part(neck.distance)) return
  ctx.save()
  ctx.translate(neck.x, neck.y)
  ctx.rotate(neck.angle)
  ctx.scale(headScale(size), headScale(size))
  drawHead(stage, time, jaw, breath)
  ctx.restore()
}

const bellyOf = ({ palette }: Stage) =>
  palette.dark ? "primary-11" : "primary-5"

/** Scales across the back, every other row shifted by half of one. */
function drawScales(stage: Stage, section: Section, row: number) {
  const { ctx, palette } = stage
  const radius = section.radius * 0.27
  const sides = row % 2 === 0 ? [-0.74, -0.26, 0.22] : [-0.5, -0.02]
  // A full one below and a smaller one above leave a bright or dark crescent.
  for (const [token, scale] of [
    [palette.dark ? "chart-3" : "chart-5", 1],
    ["primary", 0.76],
  ] as const) {
    ctx.fillStyle = palette.colors[token]
    ctx.beginPath()
    for (const side of sides) {
      const { x, y } = beside(section, side)
      ctx.moveTo(x, y)
      ctx.ellipse(
        x,
        y,
        radius * 1.2 * scale,
        radius * scale,
        section.angle + Math.PI,
        -Math.PI / 2,
        Math.PI / 2
      )
    }
    ctx.fill()
  }
}

/** The sections that carry a pair of legs. */
const LEGS = [27, 66]

function drawLeg(
  stage: Stage,
  section: Section,
  size: number,
  time: number,
  index: number,
  far: boolean
) {
  const root = beside(section, far ? 0.5 : 0.62)
  const swing = Math.sin(time * 3 + index + (far ? 1.4 : 0)) * 0.24
  const angle = section.angle + Math.PI * (far ? 0.68 : 0.78) + swing
  const thigh = section.radius * 1.75
  const knee = {
    x: root.x + Math.cos(angle) * thigh,
    y: root.y + Math.sin(angle) * thigh,
  }
  const shin = angle - 1.15 + swing * 0.6
  const foot = {
    x: knee.x + Math.cos(shin) * thigh * 0.92,
    y: knee.y + Math.sin(shin) * thigh * 0.92,
  }
  const limb = new Path2D()
  addLock(limb, {
    ...root,
    angle,
    length: thigh * 1.28,
    width: section.radius * 1.15,
    bend: -0.12,
  })
  addLock(limb, {
    ...knee,
    angle: shin,
    length: thigh * 1.2,
    width: section.radius * 0.62,
  })
  const tuft = new Path2D()
  for (const [step, spread] of [-0.5, 0, 0.5].entries()) {
    addLock(tuft, {
      ...knee,
      angle: angle + 0.5 + spread + swing,
      length: size * (0.95 - Math.abs(spread) * 0.5),
      width: size * 0.3,
      bend: 0.24 * Math.sin(time * 4 + step),
    })
  }
  fill(stage, "chart-4", tuft)
  fill(stage, far ? "chart-3" : "primary", limb)
  const claws = new Path2D()
  for (const spread of [-0.95, -0.35, 0.25, 0.9]) {
    addLock(claws, {
      ...foot,
      angle: shin + spread,
      length: size * 0.62,
      width: size * 0.2,
      bend: 0.24 * Math.sign(spread),
    })
  }
  fill(stage, accentOf(stage.palette), claws)
}

/** The tail ends in flames. */
function drawTail(stage: Stage, spine: Section[], size: number, time: number) {
  const tip = spine[SECTIONS - 3]
  const colors = [accentOf(stage.palette), "chart-4", "chart-5"]
  colors.forEach((token, layer) => {
    const path = new Path2D()
    for (let index = -2; index <= 2; index++) {
      addLock(path, {
        x: tip.x,
        y: tip.y,
        angle:
          tip.angle +
          Math.PI +
          index * (0.42 - layer * 0.1) +
          Math.sin(time * 4.4 + index + layer) * 0.16,
        length: size * (2.5 - layer * 0.62 - Math.abs(index) * 0.32),
        width: size * (0.62 - layer * 0.13),
        bend: 0.22 * Math.sin(time * 3 + index * 1.3),
      })
    }
    fill(stage, token, path)
  })
}

const SKULL =
  "M-56 4C-66-30-38-60 2-63C16-82 46-82 56-60C68-46 84-41 99-45C110-62 139-59 149-37C156-20 150-3 134-1C100 5 62 6 24 10C2 16-34 24-56 4Z"
const JAW =
  "M-34 6C-8 10 12 9 26 9C60 8 98 5 124 2C134 9 129 24 113 28C84 38 40 46 2 39C-22 35-38 24-34 6Z"
const TONGUE =
  "M8 14C40 10 76 6 100 10C112 12 122 6 132-2C126 16 110 26 92 24C62 22 34 26 8 26Z"
const TEETH =
  "M136-3L131 20L121-1ZM116 0L112 12L105 1ZM98 2L94 13L87 3ZM80 4L76 14L69 5ZM62 6L58 15L51 7Z"
const FANGS = "M120 5L112-16L105 7ZM92 8L88-3L82 9ZM72 9L68-1L62 10Z"
const HORN =
  "M10-58C-4-96-48-122-112-122C-74-106-46-84-30-46ZM-46-104C-58-130-82-146-112-150C-92-132-78-114-72-96Z"
const BROW =
  "M66-46C52-64 26-72-4-66C-30-62-52-70-72-86C-62-58-40-46-12-46C14-46 40-48 66-46Z"
const EYE = "M20-36C32-54 56-52 66-33C53-22 32-23 20-36Z"
const LID = "M12-37C28-60 62-57 73-31C56-16 26-17 12-37Z"
const NOSTRIL = "M118-38C126-46 138-42 140-32C132-28 122-30 118-38Z"

/** Seen from the side, looking right, with the neck at the origin. */
function drawHead(
  stage: Stage,
  time: number,
  jaw: number,
  breath?: () => void
) {
  const { ctx, palette } = stage
  const [accent, bone, ink] = [
    accentOf(palette),
    boneOf(palette),
    inkOf(palette),
  ]

  drawMane(stage, time)
  const far = new Path2D()
  far.addPath(pathOf(HORN), new DOMMatrix().translate(24, 4).scale(0.84))
  fill(stage, "chart-5", far)

  // The lower half turns around the hinge behind the cheek.
  const open = jaw * 0.62 + (Math.sin(time * 3.1) + 1) * 0.012
  const lift = open * -0.24
  drawWhisker(stage, time, false)
  drawThroat(stage, ink, open, lift)
  if (breath) {
    ctx.save()
    ctx.translate(12, 13)
    ctx.rotate((open + lift) / 2)
    breath()
    ctx.restore()
  }
  ctx.save()
  ctx.translate(-6, 12)
  ctx.rotate(open)
  ctx.translate(6, -12)
  drawBeard(stage, time)
  fill(stage, bellyOf(stage), pathOf(TONGUE))
  fill(stage, bone, pathOf(FANGS))
  fill(stage, "primary-active", pathOf(JAW))
  ctx.restore()

  ctx.save()
  ctx.rotate(lift)
  fill(stage, bone, pathOf(TEETH))
  fill(stage, "primary", pathOf(SKULL))
  fill(stage, ink, pathOf(NOSTRIL))
  drawEye(stage, time)
  fill(stage, "chart-3", pathOf(HORN))
  fill(stage, accent, pathOf(BROW))
  drawWhisker(stage, time, true)
  ctx.restore()

  const cheek = new Path2D()
  for (let index = 0; index < 5; index++) {
    addLock(cheek, {
      x: -34,
      y: 2 + index * 5,
      angle: Math.PI + 0.62 - index * 0.36 + Math.sin(time * 3.4 - index) * 0.1,
      length: 74 - Math.abs(index - 2) * 11,
      width: 25,
      bend: 0.16,
    })
  }
  fill(stage, "chart-4", cheek)
}

/** The dark between the jaws. */
function drawThroat(stage: Stage, ink: string, open: number, lift: number) {
  const turn = (x: number, y: number, by: number, cx = 0, cy = 0) => ({
    x: cx + (x - cx) * Math.cos(by) - (y - cy) * Math.sin(by),
    y: cy + (x - cx) * Math.sin(by) + (y - cy) * Math.cos(by),
  })
  const upper = turn(108, -6, lift)
  const lower = turn(100, 14, open, -6, 12)
  const path = new Path2D()
  path.moveTo(-24, 6)
  path.lineTo(upper.x, upper.y)
  path.quadraticCurveTo(70, (upper.y + lower.y) / 2, lower.x, lower.y)
  path.lineTo(-14, 26)
  path.closePath()
  fill(stage, ink, path)
}

function drawEye(stage: Stage, time: number) {
  const { ctx, palette } = stage
  const blink = time % 3.4 < 0.16 ? 0.12 : 1
  ctx.save()
  ctx.translate(42, -36)
  ctx.scale(1, blink)
  ctx.translate(-42, 36)
  fill(stage, inkOf(palette), pathOf(LID))
  fill(stage, boneOf(palette), pathOf(EYE))
  ctx.clip(pathOf(EYE))
  fill(stage, accentOf(palette), circle(47, -37, 13))
  ctx.beginPath()
  ctx.ellipse(48, -37, 3.6, 12, 0, 0, TAU)
  ctx.fillStyle = palette.colors[inkOf(palette)]
  ctx.fill()
  fill(stage, boneOf(palette), circle(52, -42, 2.6))
  ctx.restore()
}

function circle(x: number, y: number, radius: number) {
  const path = new Path2D()
  path.arc(x, y, radius, 0, TAU)
  return path
}

function drawMane(stage: Stage, time: number) {
  const rows = [
    { token: "chart-3", count: 9, length: 176, width: 40 },
    { token: accentOf(stage.palette), count: 8, length: 138, width: 34 },
    { token: "chart-4", count: 7, length: 98, width: 28 },
  ]
  for (const [row, { token, count, length, width }] of rows.entries()) {
    const path = new Path2D()
    for (let index = 0; index < count; index++) {
      const share = index / (count - 1)
      addLock(path, {
        x: -30 - Math.sin(share * Math.PI) * 18,
        y: mix(-50, 34, share),
        angle:
          Math.PI +
          mix(0.86, -0.72, share) +
          Math.sin(time * 3.2 - index * 0.7 + row) * 0.13,
        length: length * (0.8 + 0.26 * Math.sin(index * 2.3 + row)),
        width,
        bend: 0.2 * Math.sin(time * 2.6 - index * 0.55 + row),
      })
    }
    fill(stage, token, path)
  }
}

function drawBeard(stage: Stage, time: number) {
  const path = new Path2D()
  for (let index = 0; index < 5; index++) {
    addLock(path, {
      x: 104 - index * 17,
      y: 24 + index * 2,
      angle:
        Math.PI * 0.64 + index * 0.08 + Math.sin(time * 3 - index * 0.8) * 0.16,
      length: 64 - index * 7,
      width: 19,
      bend: 0.34,
    })
  }
  fill(stage, accentOf(stage.palette), path)
}

/** A long whisker that trails in the wind. The far one shows below the jaw. */
function drawWhisker(stage: Stage, time: number, near: boolean) {
  const lift = near ? -1 : 0.95
  const points = Array.from({ length: 26 }, (_, step) => {
    const share = step / 25
    const wave = Math.sin(share * 7 - time * 4.6 + (near ? 0 : 1.7))
    return {
      x: 138 + Math.sin(share * Math.PI) * 34 - share * 330,
      y: -18 + lift * Math.sin(share * 2.6) * 94 + wave * share * 34,
    }
  })
  fill(stage, near ? accentOf(stage.palette) : "chart-4", taper(points, 9))
}
