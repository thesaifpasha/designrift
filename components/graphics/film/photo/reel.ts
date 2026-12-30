import { createProgram, loadTexture, paint, rgb, type Texture } from "../gl"
import type { Reel } from "../reel"
import { accentOf, between, mix, type Palette } from "../stage"
import { PRINT } from "./print"

const program = createProgram({ fragment: PRINT })

type Color = [number, number, number]

let loading: Promise<Texture> | undefined

/** Muybridge took sixteen, and twelve in a second make a calm gallop. */
const PHOTOS_PER_SECOND = 12

/** How bright a color looks, from 0 to 1. */
function brightness(hex: string) {
  const [red, green, blue] = rgb(hex)
  return Math.cbrt(red ** 2.2 * 0.21 + green ** 2.2 * 0.72 + blue ** 2.2 * 0.07)
}

const contrast = (one: string, other: string) =>
  Math.abs(brightness(one) - brightness(other))

/** The darkest ink. By night it is the black paper itself. */
const keyOf = ({ colors, dark }: Palette): Color =>
  dark
    ? rgb(colors["primary-1"])
    : (rgb(colors["primary-12"]).map((part) => part * 0.6) as Color)

/** The field and the second ink of every pair. Neighbors on the sheet are far apart. */
function pairsOf(palette: Palette) {
  const { colors, dark } = palette
  const other = colors[accentOf(palette)]
  // A horse in dark ink needs a field that is not dark itself.
  const darkest = colors[dark ? "primary-1" : "primary-12"]
  const main =
    contrast(colors.primary, darkest) > 0.12
      ? colors.primary
      : colors["chart-1"]
  // A night with a blazing sky is no night, so a bright color becomes the moon.
  const field = dark && brightness(main) > 0.8 ? colors["primary-7"] : main
  const pale = colors[dark ? "chart-5" : "primary-2"]
  const soft = colors[dark ? "chart-3" : "primary-5"]
  const tint = colors[dark ? "chart-1" : "chart-4"]
  const wanted = [
    [field, field === main ? other : main],
    [soft, main],
    [other, main],
    [tint, main],
    [field, soft],
    [tint, other],
    [other, pale],
    [soft, other],
  ]
  const spare = [main, pale, colors["primary-11"]]
  return wanted.map(([first, second]) => {
    if (contrast(first, second) > 0.13) return [first, second]
    spare.sort((one, two) => contrast(two, first) - contrast(one, first))
    return [first, spare[0]]
  })
}

/** The camera steps back from one panel to four and to all sixteen, and returns. */
function cameraAt(time: number) {
  const back = 1 - between(time, 7.1, 7.95)
  const four = between(time, 1.85, 2.6) * back
  const sixteen = between(time, 3.95, 4.7) * back
  // In powers of two, so it moves at the same pace at every distance.
  const across = 2 ** (four + sixteen)
  const start = across < 2 ? 1 : mix(1, 0, (across - 2) / 2)
  return [start, start, across]
}

export async function open(): Promise<Reel> {
  const gallop = await (loading ??= loadTexture(
    new URL("./gallop.avif", import.meta.url),
    { mipmaps: true }
  ))
  return {
    scenes: [
      { name: "One", length: 2.2 },
      { name: "Four", length: 2.1 },
      { name: "Sixteen", length: 3.7 },
    ],
    still: 0.5,
    draw(stage, time) {
      const { colors, dark } = stage.palette
      const pairs = pairsOf(stage.palette)
      paint(stage, () =>
        program.draw({
          time,
          gallop,
          camera: cameraAt(time),
          photo: Math.floor(time * PHOTOS_PER_SECOND + 0.001),
          fields: pairs.flatMap(([field]) => rgb(field)),
          seconds: pairs.flatMap(([, second]) => rgb(second)),
          paper: rgb(dark ? colors.background : colors["primary-1"]),
          key: keyOf(stage.palette),
          pale: rgb(colors["chart-5"]),
          dark: dark ? 1 : 0,
        })
      )
    },
  }
}
