import { drawDragon, headScale } from "./dragon"
import { drawGaze, drawHide, drawIris, irisOf } from "./eye"
import { drawBlaze, drawEmbers, drawFire } from "./fire"
import { drawGirl, eyeOf, type GirlPose, type Mood } from "./girl"
import type { Reel } from "./reel"
import {
  ROWS,
  drawClouds,
  drawMoon,
  drawPetals,
  drawSky,
  drawSplash,
  drawWaves,
  moonOf,
} from "./sea"
import {
  TAU,
  between,
  clamp,
  during,
  ease,
  fraction,
  mix,
  type Stage,
} from "./stage"
import { createTrack } from "./track"
import { BEAT, drawWall } from "./wall"

/** The scenes in order. Every one grows out of the one before. */
const SCENES = [
  { name: "Girl", length: 7.5 },
  { name: "Eye", length: 4.4 },
  { name: "Dragon", length: 6.6 },
  { name: "Fire", length: 4.4 },
]

const [GIRL, EYE, DRAGON] = SCENES.map(({ length }) => length)
const STARTS = { eye: GIRL, dragon: GIRL + EYE, fire: GIRL + EYE + DRAGON }

const DURATION = SCENES.reduce((sum, { length }) => sum + length, 0)

export const animation: Reel = {
  scenes: SCENES,
  still: 5.05,
  draw: drawFilm,
}

function drawFilm(stage: Stage, time: number) {
  if (time < STARTS.eye) drawMeeting(stage, time)
  else if (time < STARTS.dragon) drawEyeScene(stage, time - STARTS.eye)
  else if (time < STARTS.fire) drawFlight(stage, time - STARTS.dragon)
  else drawRoar(stage, time - STARTS.fire, time - DURATION)
}

/** Down with every other beat, and back up a little slower. */
function nodAt(turns: number) {
  const at = fraction(turns)
  return at < 0.4 ? ease.soft(at / 0.4) : 1 - ease.soft((at - 0.4) / 0.6)
}

/** Lost in her music, until she notices us. */
function girlAt({ width, height }: Stage, time: number): GirlPose {
  const scale = Math.min(height / 490, width / 410)
  // She stops dancing to look at us.
  const still = between(time, 4.5, 5.2)
  const sway = Math.sin((time / BEAT / 8) * TAU) * (1 - still)
  const aside = during(time, 3.2, 4.1) - during(time, 2.3, 3.1)
  const nod = nodAt(time / BEAT / 2) * (1 - still)

  // Drawn like anime: a few drawings, and the one in between for a blink.
  const awake = time > 1.12
  const isBlinking = (at: number) => time > at && time < at + 0.16
  const lids = isBlinking(1.02) || isBlinking(3.02) || isBlinking(4.4)
  const eyes: Mood = !awake
    ? lids
      ? "half"
      : "shut"
    : lids
      ? "half"
      : time > 4.5 && time < 6
        ? "cool"
        : "calm"
  const winks = time > 5.2 && time < 5.9
  return {
    x: width * 0.5,
    // As far down as it takes to hide where the drawing ends.
    y: Math.max(height * 0.49, height - 350 * scale),
    scale,
    time,
    // She already stands half turned, so there is more room on one side.
    yaw: 0.06 + Math.max(aside * 0.24, aside * 0.08) + sway * 0.06,
    pitch: nod * 0.05 - 0.02,
    roll: sway * 0.05 + still * 0.07 + nod * 0.012,
    left: winks ? "glad" : eyes,
    right: eyes,
    mouth: time > 4.5 && time < 6.4 ? "cool" : "calm",
    gaze: aside,
  }
}

/** The camera comes so close that her eye becomes another one. */
function drawMeeting(stage: Stage, time: number) {
  const { ctx, width, height } = stage
  const pose = girlAt(stage, time)
  const eye = eyeOf(pose)
  const near = between(time, 6.1, GIRL, ease.in)
  const turned = between(time, 6.1, GIRL - 0.3)
  const iris = irisOf(stage)
  const zoom = (iris / eye.radius) ** near
  const [x, y] = [mix(eye.x, width / 2, turned), mix(eye.y, height / 2, turned)]
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(zoom, zoom)
  ctx.rotate(-pose.roll * turned)
  ctx.translate(-eye.x, -eye.y)
  drawWall(stage, time)
  drawGirl(stage, pose)
  ctx.restore()
  if (near < 0.6) return
  ctx.save()
  ctx.translate(x, y)
  ctx.globalAlpha = clamp((near - 0.6) / 0.35)
  drawIris(
    stage,
    { x: 0, y: 0, pupil: mix(1, 0.6, near), time: 0 },
    eye.radius * zoom
  )
  ctx.restore()
}

/** It wakes up, looks around, blinks, and has seen enough. */
function drawEyeScene(stage: Stage, time: number) {
  const { ctx, width } = stage
  const wake = between(time, 0, 0.7, ease.out)
  const blink = 1 - pulse(time, 1.35, 0.3)
  const shut = between(time, 3.35, 3.75)
  const left = during(time, 0.85, 1.75)
  const right = during(time, 1.75, 2.5)
  const focus = between(time, 2.6, 3)
  drawGaze(stage, {
    open: mix(3.4, 1, wake) * blink * (1 - shut) - focus * 0.2 * (1 - shut),
    x: left * -0.8 + right * 0.85,
    y: left * 0.2 - right * 0.1,
    pupil: mix(mix(0.6, 0.35, wake), 0.02, focus) + pulse(time, 2.2, 0.9) * 0.2,
    time,
  })
  if (time < 3.6) return
  // Its body starts to move, and the hide rushes past.
  ctx.save()
  ctx.globalAlpha = between(time, 3.65, 3.9)
  drawHide(stage, ease.in(clamp((time - 3.65) / 1.6)) * width * 3.4)
  ctx.restore()
}

/** Up at the moment, and back down after a while. */
const pulse = (time: number, at: number, length: number) =>
  Math.sin(clamp((time - at) / length) * Math.PI) ** 2

/** Out of the sea, once around the moon, behind it, and away. */
function flightOf(stage: Stage, length: number) {
  const { width, height } = stage
  const { x, y, radius } = moonOf(stage)
  const picture = ([across, down]: [number, number]): [number, number] => [
    across * width,
    down * height,
  ]
  const moon = ([across, down]: [number, number]): [number, number] => [
    x + across * radius,
    y + down * radius,
  ]
  const start: [number, number][] = [
    [-0.4, 1.5],
    [0.02, 1.05],
  ]
  const around: [number, number][] = [
    [-1.75, 0.1],
    [-1.08, -1],
    [0.05, -1.24],
    [1.12, -0.78],
    [1.3, 0.35],
    [0.5, 1.12],
    [-0.75, 1],
    [-1.36, 0.16],
    [-0.62, -0.46],
    [0.45, -0.38],
    [1.5, -0.05],
  ]
  // Just far enough for the tail to leave the picture as well.
  const gone = 1.04 + length / width
  const end: [number, number][] = [
    [1.18, 0.5],
    [(1.18 + gone) / 2, 0.46],
    [gone, 0.44],
  ]
  const track = createTrack([
    ...start.map(picture),
    ...around.map(moon),
    ...end.map(picture),
  ])
  return {
    track,
    /** The moon is in front from its left edge to its right one. */
    hidden: track.marks[9],
    back: track.marks[12],
    from: track.marks[1],
  }
}

function drawFlight(stage: Stage, time: number) {
  const { ctx, width, height } = stage
  const size = Math.min(width, height) * 0.064
  const length = size * 30
  const { track, hidden, back, from } = flightOf(stage, length)
  const pose = {
    track,
    head: mix(from, track.length, between(time, 0.1, 6.6, glide)),
    length,
    size,
    time,
    jaw: pulse(time, 2.2, 1.3) * 0.7,
  }
  const isBehind = (distance: number) => distance > hidden && distance < back

  drawSky(stage, time)
  drawClouds(stage, time, "far")
  drawPetals(stage, time + 3, false)
  drawDragon(stage, { ...pose, part: isBehind })
  drawMoon(stage, time)
  drawClouds(stage, time, "near")
  drawWaves(stage, 0, time)
  drawWaves(stage, 1, time)
  drawDragon(stage, { ...pose, part: (distance) => !isBehind(distance) })
  drawSplash(stage, { x: width * 0.07, y: height * 0.9 }, time - 0.55)
  for (let row = 2; row < ROWS; row++) drawWaves(stage, row, time)
  drawPetals(stage, time, true)

  // The hide from the last scene is still leaving.
  const gone = between(time, 0, 0.75, ease.in)
  if (gone < 1) {
    ctx.save()
    const edge = width * (1 - gone * 1.35)
    ctx.beginPath()
    ctx.moveTo(-width, -height)
    ctx.lineTo(edge + width * 0.1, -height * 0.1)
    ctx.quadraticCurveTo(edge + width * 0.3, height / 2, edge, height * 1.1)
    ctx.lineTo(-width, height * 1.1)
    ctx.closePath()
    ctx.clip()
    drawHide(stage, width * (3.4 + time * 6))
    ctx.restore()
  }
}

/** Slow at both ends, but never standing still in between. */
const glide = (x: number) => mix(x, ease.inOut(x), 0.32)

/** Right in front of us. Behind its fire the film starts again. */
function drawRoar(stage: Stage, time: number, next: number) {
  const { ctx, width, height } = stage
  const size = Math.min(height * 0.19, width * 0.14)
  const track = createTrack(
    [
      [-1.2, 1.7],
      [-0.45, 1.18],
      [0.02, 0.76],
      [0.27, 0.53],
      [0.7, 0.5],
      [1.2, 0.5],
    ].map(([x, y]) => [x * width, y * height])
  )
  const arrive = between(time, 0, 1.15, ease.out)
  // It draws breath before it roars.
  const inhale = pulse(time, 0.95, 0.8)
  const jaw = between(time, 1.4, 1.75, ease.out)
  const power = between(time, 1.5, 2.2, ease.out)
  const shake = jaw * Math.sin(time * 46) * size * 0.016
  const pose = {
    track,
    head:
      track.marks[3] -
      width * 1.05 * (1 - arrive) -
      inhale * size * 1.1 +
      jaw * size * 0.4,
    length: size * 26,
    size,
    time: time + 40,
    jaw: jaw + inhale * 0.12,
    breath: () =>
      drawFire(stage, {
        power,
        reach: (Math.hypot(width, height) * 0.62) / headScale(size),
        root: 7,
        time,
      }),
  }
  drawSky(stage, time + DRAGON)
  drawClouds(stage, time + DRAGON, "far")
  drawMoon(stage, time + DRAGON)
  drawPetals(stage, time + DRAGON + 3, false)
  drawPetals(stage, time + DRAGON, true)
  drawEmbers(stage, time, power)
  ctx.save()
  ctx.translate(shake, -shake)
  drawDragon(stage, pose)
  ctx.restore()
  drawBlaze(stage, between(time, 2.2, 4, ease.soft), time, () =>
    drawMeeting(stage, next)
  )
}
