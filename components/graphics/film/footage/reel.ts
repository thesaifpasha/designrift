import { createProgram, paint, rgb } from "../gl"
import type { Reel } from "../reel"
import { accentOf, type Palette } from "../stage"
import { GRADE } from "./grade"
import { createPlayer } from "./player"

const program = createProgram({ fragment: GRADE })

const SCENES = [
  { name: "From above", length: 3.8 },
  { name: "Side view", length: 5.2 },
]
const LENGTH = 9

let loading: Promise<string> | undefined

/** The whole file at once, so jumping around works on every server. */
async function fetchFilm() {
  const response = await fetch(new URL("./jellyfish.mp4", import.meta.url))
  const file = await response.blob()
  return URL.createObjectURL(new Blob([file], { type: "video/mp4" }))
}

/** How much closer a color is to blue than to anything warm. */
function coolness(hex: string) {
  const [red, green, blue] = rgb(hex)
  return blue - (red + green) / 2
}

/** The cooler color becomes the water, and the warmer one the light in it. */
function colorsOf(palette: Palette) {
  const { colors } = palette
  const pair = [colors.primary, colors[accentOf(palette)]]
  pair.sort((one, other) => coolness(other) - coolness(one))
  const [sea, lantern] = pair
  return {
    sea: rgb(sea),
    lantern: rgb(lantern),
    ink: rgb(colors["primary-12"]),
  }
}

export async function open(): Promise<Reel> {
  const player = await createPlayer(await (loading ??= fetchFilm()), LENGTH)
  return {
    scenes: SCENES,
    still: 6.2,
    draw(stage, time) {
      player.show(time)
      paint(stage, () =>
        program.draw({
          film: player.film,
          grain: (Math.floor(time * 24) * 17.3) % 611,
          dark: stage.palette.dark ? 1 : 0,
          ...colorsOf(stage.palette),
        })
      )
    },
    settle: player.settle,
  }
}
