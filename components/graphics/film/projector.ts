import { EXTRA_TOKENS, SHADCN_TOKENS } from "@/lib/engine/tokens"

import { keepPace } from "./pace"
import { lengthOf, type Reel } from "./reel"
import { ease, type Palette } from "./stage"

const STEPS = Array.from({ length: 12 }, (_, index) => index + 1)
const NAMES = [
  ...SHADCN_TOKENS,
  ...EXTRA_TOKENS,
  ...STEPS.map((step) => `primary-${step}`),
]

/** The theme and the mode that an element is in. */
export function readPalette(element: Element): Palette {
  const style = getComputedStyle(element)
  return {
    dark: style.colorScheme === "dark",
    colors: Object.fromEntries(
      NAMES.map((name) => [name, style.getPropertyValue(`--${name}`).trim()])
    ),
  }
}

/** Seconds in which one film turns into the next. Both play on meanwhile. */
export const BLEND = 1.2
/** The very first film only has to appear. */
const APPEAR = 0.4

export interface Screen {
  canvas: HTMLCanvasElement
  /** In pixels. The canvas takes it with its next picture, so it never goes blank. */
  size: [width: number, height: number]
  palette: () => Palette
  visible: boolean
}

interface Film {
  reel: Reel
  length: number
  time: number
  /** How much of the films below it already covers, from 0 to 1. */
  share: number
  /** Seconds until it covers them completely. */
  blend: number
}

/** Plays films on any number of screens at the same time. */
export class Projector {
  /** From the bottom to the top. More than one only while they blend. */
  #films: Film[] = []
  #playing = false
  #screens = new Set<Screen>()
  #listeners = new Set<() => void>()
  #frame = 0
  #last = 0

  /** Where the film on top is, in seconds. */
  get time() {
    return this.#films.at(-1)?.time ?? 0
  }

  /** How long it is, in seconds. */
  get length() {
    return this.#films.at(-1)?.length ?? 0
  }

  /** Puts in another film. It starts at its beginning and blends in over the last. */
  show(reel: Reel) {
    const top = this.#films.at(-1)
    if (top?.reel === reel) return
    const known = this.#films.findIndex((film) => film.reel === reel)
    if (known < 0) {
      const blend = top ? BLEND : APPEAR
      const length = lengthOf(reel)
      this.#films.push({ reel, length, time: 0, share: 0, blend })
    } else {
      // Somebody turned back halfway, so the blend goes the other way from here.
      const [film] = this.#films.splice(known, 1)
      film.share = 1 - top!.share
      this.#films[0].share = 1
      this.#films.push(film)
    }
    this.refresh()
  }

  add(screen: Screen) {
    this.#screens.add(screen)
    this.refresh()
    return () => {
      this.#screens.delete(screen)
    }
  }

  /** Runs after every frame. */
  listen(listener: () => void) {
    this.#listeners.add(listener)
    return () => {
      this.#listeners.delete(listener)
    }
  }

  play() {
    this.#playing = true
    this.refresh()
  }

  pause() {
    this.#playing = false
  }

  /** Jumps to a moment, and doesn't wait for a film that is still blending in. */
  seek(time: number) {
    const film = this.#films.at(-1)
    if (!film) return
    film.time = Math.max(0, Math.min(film.length - 0.001, time))
    film.share = 1
    this.refresh()
  }

  /** Draws once more, for example after the theme has changed. */
  refresh = () => {
    if (this.#frame) return
    this.#last = 0
    this.#frame = requestAnimationFrame(this.#tick)
  }

  #tick = (now: number) => {
    this.#frame = 0
    const seen = [...this.#screens].filter(({ visible }) => visible)
    if (this.#films.length === 0 || seen.length === 0) return
    if (this.#playing) keepPace(now)
    // A slow computer skips pictures, so a recording never gets longer. After
    // more than a second, nobody was looking, and the film goes on from there.
    const gap = this.#last ? (now - this.#last) / 1000 : 0
    const passed = gap > 1 ? 0 : gap
    this.#last = now
    for (const film of this.#films) {
      film.share = Math.min(1, film.share + passed / film.blend)
      if (this.#playing) film.time = (film.time + passed) % film.length
    }
    // Nobody sees what lies below a film that covers everything.
    const lowest = this.#films.findLastIndex(({ share }) => share === 1)
    this.#films.splice(0, lowest)
    for (const screen of seen) this.#draw(screen)
    this.#listeners.forEach((listener) => listener())
    const { reel, share } = this.#films.at(-1)!
    if (!this.#playing) void reel.settle?.()?.then(this.refresh)
    // A listener may have asked for a picture already.
    if (this.#playing || share < 1) {
      this.#frame ||= requestAnimationFrame(this.#tick)
    }
  }

  #draw({ canvas, size: [width, height], palette }: Screen) {
    const ctx = canvas.getContext("2d")
    if (!ctx || !width || !height) return
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    ctx.reset()
    const look = { width, height, palette: palette() }
    if (this.#films[0].share === 1 && this.#films.length === 1) {
      this.#films[0].reel.draw({ ctx, ...look }, this.#films[0].time)
      return
    }
    // A film may clip or clear its stage, so each one gets it for itself.
    const stage = openStage(width, height)
    for (const { reel, time, share } of this.#films) {
      stage.reset()
      reel.draw({ ctx: stage, ...look }, time)
      ctx.globalAlpha = ease.soft(share)
      ctx.drawImage(stage.canvas, 0, 0, width, height, 0, 0, width, height)
    }
  }
}

let hidden: CanvasRenderingContext2D | undefined

/** A stage behind the scenes. It only ever grows, because changing its size is slow. */
function openStage(width: number, height: number) {
  hidden ??= document.createElement("canvas").getContext("2d")!
  const { canvas } = hidden
  if (canvas.width < width) canvas.width = width
  if (canvas.height < height) canvas.height = height
  return hidden
}
