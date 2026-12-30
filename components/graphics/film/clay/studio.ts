import { rgb } from "../gl"
import {
  TAU,
  clamp,
  mix,
  isBright,
  popsOf,
  type Palette,
  type Stage,
} from "../stage"
import { FORMS, pulled, stand, vessel, type Form, type Turned } from "./shapes"

export const SCENE = 3
const ORDER = [FORMS.bowl, FORMS.vase, FORMS.bottle, FORMS.cup]
export const LOOP = SCENE * ORDER.length

type Color = [number, number, number]

/** Light adds up in linear values, not in those of the screen. */
export const linear = (hex: string) =>
  rgb(hex).map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  ) as Color

const blend = (one: Color, two: Color, share: number) =>
  one.map((c, index) => mix(c, two[index], share)) as Color

/** The form on the wheel. It rests for a moment, then the hands come back. */
function formAt(time: number): Form {
  const along = (time / SCENE) % ORDER.length
  const index = Math.floor(along)
  const share = clamp((along - index - 0.36) / 0.64)
  return pulled(ORDER[index], ORDER[(index + 1) % ORDER.length], share)
}

/** The finished pieces. They never change, so they are turned only once. */
const FINISHED = [
  vessel({
    body: [
      0.24, 0.3, 0.325, 0.335, 0.325, 0.285, 0.2, 0.115, 0.082, 0.08, 0.11,
    ],
    height: 1.62,
    foot: 0.24,
    wall: 0.04,
  }),
  vessel({
    body: [
      0.19, 0.235, 0.255, 0.265, 0.27, 0.272, 0.273, 0.275, 0.278, 0.282, 0.287,
    ],
    height: 0.5,
    foot: 0.2,
    wall: 0.034,
  }),
  vessel({
    body: [0.2, 0.3, 0.36, 0.39, 0.402, 0.4, 0.38, 0.336, 0.262, 0.16, 0.1],
    height: 0.74,
    foot: 0.19,
    wall: 0.04,
  }),
  vessel({
    body: [
      0.4, 0.44, 0.47, 0.492, 0.508, 0.52, 0.53, 0.538, 0.545, 0.551, 0.556,
    ],
    height: 0.2,
    foot: 0.41,
    wall: 0.036,
  }),
]

const WHEEL = stand(
  [
    [0, 0],
    [0.5, 0],
    [0.5, 0.07],
    [0.98, 0.07],
    [0.98, 0.18],
    [0, 0.18],
  ],
  0.018
)

const pedestal = (radius: number, height: number) =>
  stand(
    [
      [0, 0],
      [radius, 0],
      [radius, height],
      [0, height],
    ],
    0.022
  )

/** Where everything stands: across, deep, and how high its pedestal is. */
interface Layout {
  bottle: [number, number, number]
  cup: [number, number, number]
  jar: [number, number, number]
  dish: [number, number, number]
  /** How much of the studio fits in, from top to bottom. */
  frame: number
  /** What the camera looks at, and from how high. */
  aim: number
  pitch: number
}

const WIDE: Layout = {
  bottle: [-1.5, -0.75, 0.16],
  cup: [1.14, 0.95, 0],
  jar: [1.72, -0.08, 0.62],
  dish: [-1.38, 0.8, 0],
  frame: 2.8,
  aim: 0.88,
  pitch: 0.27,
}
const SQUARE: Layout = {
  bottle: [-0.98, -1.15, 0.5],
  cup: [0.8, 1.15, 0],
  jar: [1.0, -1.1, 1.0],
  dish: [-0.74, 1.42, 0],
  frame: 3.36,
  aim: 0.88,
  pitch: 0.31,
}
const TALL: Layout = {
  bottle: [-0.56, -1.5, 0.95],
  cup: [0.6, 1.3, 0],
  jar: [0.6, -1.5, 1.45],
  dish: [-0.36, 1.56, 0],
  frame: 4.2,
  aim: 0.95,
  pitch: 0.36,
}

function layoutFor(aspect: number): Layout {
  const [one, two, share] =
    aspect > 1
      ? [SQUARE, WIDE, clamp((aspect - 1) / 0.7)]
      : [TALL, SQUARE, clamp((aspect - 0.5625) / 0.4375)]
  const place = (key: "bottle" | "cup" | "jar" | "dish") =>
    one[key].map((value, index) =>
      mix(value, two[key][index], share)
    ) as Layout["cup"]
  return {
    bottle: place("bottle"),
    cup: place("cup"),
    jar: place("jar"),
    dish: place("dish"),
    frame: mix(one.frame, two.frame, share),
    aim: mix(one.aim, two.aim, share),
    pitch: mix(one.pitch, two.pitch, share),
  }
}

/** A long lens far away, as product photographers like it. */
function cameraFor({ width, height }: Stage, layout: Layout, time: number) {
  const aspect = width / height
  const phase = (time / LOOP) * TAU
  const turn = Math.sin(phase) * 0.11
  const pitch = layout.pitch + Math.cos(phase) * 0.018
  const far = 10
  const back = [
    Math.sin(turn) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(turn) * Math.cos(pitch),
  ]
  const eye = [back[0] * far, layout.aim + back[1] * far, back[2] * far]
  const right = [Math.cos(turn), 0, -Math.sin(turn)]
  const up = [
    back[1] * right[2] - back[2] * right[1],
    back[2] * right[0] - back[0] * right[2],
    back[0] * right[1] - back[1] * right[0],
  ]
  // Narrower than a phone or wider than a cinema: step back, so nobody is cut off.
  const frame =
    layout.frame * Math.max(1, 0.5625 / aspect) * (1 - 0.02 * Math.cos(phase))
  const long = (far * 2) / frame
  return {
    eye,
    view: [...right, ...up, ...back.map((value) => -value)],
    lens: [long / aspect, long],
  }
}

export interface Piece {
  turned: Turned
  spot: number[]
  turn: number
  /** The average, as the neighbors see it. */
  tint: Color
  /** The lower part, and where it ends. */
  under: [...Color, number]
  glaze?: { glaze: Color; dip: Color; clay: Color; spice: Color; cut: number[] }
  paint?: { paint: Color; shade: Color; grooves: number }
}

/** The shade of the theme that stands out best against the main color. */
function secondOf({ colors }: Palette) {
  if (colors.highlight !== colors.primary) return "highlight"
  const main = rgb(colors.primary)
  const away = (token: string) =>
    Math.hypot(...rgb(colors[token]).map((c, index) => c - main[index]))
  return ["chart-2", "chart-3", "chart-4"].reduce((best, token) =>
    away(token) > away(best) ? token : best
  )
}

/** All pieces in the colors of the theme. Vessels first, then what they stand on. */
function piecesFor(palette: Palette, layout: Layout, time: number): Piece[] {
  const { dark, colors } = palette
  const token = (name: string) => linear(colors[name])
  const white = token(dark ? "primary-12" : "primary-1")
  const main = token("primary")
  const accent = token(secondOf(palette))
  const deep = token(dark ? "primary-7" : "chart-5")
  const clay = blend(white, token("primary-8"), 0.8)
  const spice = blend(token(dark ? "primary-2" : "primary-12"), main, 0.12)
  const turn = (time / LOOP) * TAU * 2

  const pot = (
    turned: Turned,
    [x, z, base]: readonly number[],
    glaze: Color,
    dip: Color,
    [line, run, specks]: number[],
    seed: number,
    angle = seed
  ): Piece => ({
    turned,
    spot: [x, z, base, turned.height],
    turn: angle,
    tint: glaze,
    under: [...dip, line],
    glaze: {
      glaze,
      dip,
      clay,
      spice,
      cut: [line * turned.height, run * turned.height, specks, seed],
    },
  })
  const block = (
    turned: Turned,
    [x, z]: readonly number[],
    paint: string,
    grooves = 0
  ): Piece => ({
    turned,
    spot: [x, z, 0, turned.height],
    turn: grooves ? turn : 0,
    tint: linear(colors[paint]),
    under: [...linear(colors[paint]), 0],
    paint: {
      paint: rgb(colors[paint]),
      shade: rgb(colors[dark ? "primary-1" : "primary-8"]),
      grooves,
    },
  })

  const [bottle, cup, jar, dish] = FINISHED
  const shelf = dark ? "primary-5" : "primary-4"
  return [
    pot(
      vessel(formAt(time)),
      [0, 0, 0.18],
      main,
      accent,
      [0.5, 0.3, 0.8],
      1,
      turn
    ),
    pot(bottle, layout.bottle, accent, main, [0.4, 0.2, 0.7], 2),
    pot(
      cup,
      layout.cup,
      linear(popsOf(palette)[0]),
      white,
      [0.5, 0.25, 0.7],
      3
    ),
    pot(jar, layout.jar, white, dark ? accent : main, [0.5, 0.3, 0.9], 4),
    pot(dish, layout.dish, deep, accent, [0.3, 0.2, 0.6], 5),
    block(WHEEL, [0, 0], dark ? "primary-7" : "primary-5", 1),
    block(pedestal(0.5, layout.bottle[2]), layout.bottle, shelf),
    block(pedestal(0.48, layout.jar[2]), layout.jar, shelf),
  ]
}

/** Two softboxes and a light from behind. By day they fill the room, by night they carve. */
function lightsFor({ dark, colors }: Palette) {
  const accent = linear(colors[dark ? "primary-11" : "primary-2"])
  if (dark)
    return {
      lamps: [-4.5, 4, 2.6, 3.7, 3.1, -2.5, -3, 3.1, -3.5],
      lampSides: [0.62, 0, 1.25, 0.45, 0, 0.7, 0.55, 0, -0.45],
      lampUps: [0.85, 1.35, -0.4, -0.3, 1.6, 0.2, 0.2, 1.6, 0.25],
      glows: [15, 14.6, 14.2, ...accent.map((c) => 5 + c * 9), 11, 11, 11.4],
      airs: [0.03, 0.03, 0.03, 0.065, 0.065, 0.07],
    }
  return {
    lamps: [-4.8, 4.4, 1.9, 4.4, 2.8, 3, 1.4, 5, -3.6],
    lampSides: [0.55, 0, 1.4, 0.34, 0, -0.5, 1.3, 0, 0.5],
    lampUps: [0.95, 1.4, -0.4, -0.4, 1.7, -0.3, -0.25, 0.7, 0.9],
    glows: [14, 13.7, 13.3, 6.4, 6.4, 6.6, 10, 10, 10.2],
    airs: [0.32, 0.32, 0.32, 0.26, 0.26, 0.27],
  }
}

/** Everything the shaders want to know about one moment. */
export function studioFor(stage: Stage, time: number) {
  const { palette, width, height } = stage
  const { dark, colors } = palette
  const layout = layoutFor(width / height)
  const pieces = piecesFor(palette, layout, time)
  const papers = (
    dark
      ? ["primary-3", "primary-1", "primary-5"]
      : [
          isBright(colors.primary) ? "primary-3" : "primary-4",
          "primary-8",
          "primary-2",
        ]
  ).map((name) => colors[name])
  return {
    pieces,
    shared: {
      ...cameraFor(stage, layout, time),
      ...lightsFor(palette),
      spots: pieces.flatMap(({ spot }) => spot),
      shapes: pieces.flatMap(({ turned }) => turned.silhouette),
      tints: pieces.flatMap(({ tint, turned }) => [
        ...tint,
        Math.max(...turned.silhouette),
      ]),
      unders: pieces.flatMap(({ under }) => under),
      grounds: papers.flatMap(linear),
    },
    ground: {
      papers: papers.flatMap(rgb),
      exposure: dark ? 0.8 : 2,
      polish: dark ? 0.9 : 0.35,
      halo: [0, 1.6, dark ? 0.75 : 0.6],
    },
  }
}
