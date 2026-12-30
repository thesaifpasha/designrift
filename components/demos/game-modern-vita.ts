import { drawGirl, type GirlPose } from "@/components/graphics/film/girl"
import { Projector } from "@/components/graphics/film/projector"
import type { Reel } from "@/components/graphics/film/reel"
import {
  accentOf,
  during,
  ease,
  fill,
  fraction,
  popsOf,
  type Palette,
} from "@/components/graphics/film/stage"

/** The same girl, with the colors of the theme in other places. */
export const LOOKS = {
  field: { name: "Field", hair: (palette: Palette) => palette },
  mirror: {
    name: "Mirror",
    hair: (palette: Palette) => {
      const { primary } = palette.colors
      return dyed(palette, palette.colors[accentOf(palette)], primary)
    },
  },
  flare: {
    name: "Flare",
    hair: (palette: Palette) => {
      const [pop, zap] = popsOf(palette)
      return dyed(palette, zap, pop)
    },
  },
} satisfies Record<
  string,
  { name: string; hair: (palette: Palette) => Palette }
>
export type Look = keyof typeof LOOKS

function dyed({ dark, colors }: Palette, left: string, right: string): Palette {
  return {
    dark,
    colors: {
      ...colors,
      primary: left,
      "primary-active": left,
      highlight: right,
    },
  }
}

/** Seconds that an answer shows in her face. */
const ANSWER = 1.7

/** What she is up to. The card writes here, and the next picture shows it. */
const self = { look: "field" as Look, x: 0, y: 0, winksAt: -9, isGlad: false }
let at = { x: 0, y: 0, time: 0 }

/** Between two blinks lie three seconds and a bit, and never the same. */
const isBlinking = (time: number) =>
  fraction(time / 3.3) < 0.045 || Math.abs(fraction(time / 7.9) - 0.5) < 0.009

function poseOf(width: number, height: number, time: number): GirlPose {
  const scale = Math.min(height / 455, width / 390)
  // Her head follows, and takes a moment for it.
  const passed = Math.min(0.1, Math.abs(time - at.time))
  const share = 1 - Math.exp(-passed * 7)
  at = {
    time,
    x: at.x + (self.x - at.x) * share,
    y: at.y + (self.y - at.y) * share,
  }
  const answer = during(time, self.winksAt, self.winksAt + ANSWER, 0.18)
  const isAnswering = answer > 0.5
  const lids = isBlinking(time) ? "half" : isAnswering ? "cool" : "calm"
  const breath = Math.sin(time * 1.5)
  return {
    x: width * 0.5,
    y: Math.max(height * 0.5, height - 340 * scale) + breath * scale * 1.4,
    scale,
    time,
    yaw: 0.08 + Math.max(at.x * 0.24, at.x * 0.08),
    pitch: at.y * 0.09 + ease.soft(answer) * 0.03,
    roll: at.x * 0.03 + answer * 0.06 + breath * 0.004,
    left: isAnswering && !self.isGlad ? "glad" : lids,
    right: lids,
    mouth: isAnswering ? "cool" : "calm",
    gaze: at.x,
  }
}

const portrait: Reel = {
  scenes: [{ name: "Vita", length: 120 }],
  still: 1.5,
  draw(stage, time) {
    const { ctx, width, height, palette } = stage
    fill(stage, palette.dark ? "primary-4" : "primary-5")
    // The cut of the logo, large and calm behind her.
    ctx.fillStyle = palette.colors[palette.dark ? "primary-5" : "primary-4"]
    const lean = height * 0.839
    for (const [from, wide] of [
      [0.02, 0.2],
      [0.3, 0.06],
      [0.62, 0.32],
    ]) {
      ctx.beginPath()
      ctx.moveTo(width * from - lean / 2, 0)
      ctx.lineTo(width * (from + wide) - lean / 2, 0)
      ctx.lineTo(width * (from + wide) + lean / 2, height)
      ctx.lineTo(width * from + lean / 2, height)
      ctx.fill()
    }
    drawGirl(
      { ...stage, palette: LOOKS[self.look].hair(palette) },
      poseOf(width, height, time)
    )
  },
}

/** One picture for both halves of a comparison. */
export const vita = new Projector()

export function wake(isCalm: boolean) {
  vita.show(portrait)
  if (isCalm) vita.seek(portrait.still)
  else vita.play()
}

export function dress(look: Look) {
  self.look = look
  vita.refresh()
}

/** Somebody moves the pointer over her, from -1 to 1 both ways. */
export function lookAt(x: number, y: number) {
  self.x = x
  self.y = y
}

/** She winks, or only smiles. */
export function answer(isGlad: boolean) {
  self.winksAt = vita.time
  self.isGlad = isGlad
}
