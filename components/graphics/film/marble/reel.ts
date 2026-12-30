import { createProgram, paint, rgb } from "../gl"
import type { Reel } from "../reel"
import { accentOf, popsOf, type Palette } from "../stage"
import { FRONT, SCENES, ripplesAt, stepsAt, stylusesAt, teethAt } from "./bath"
import { MARBLE } from "./shader"

const marble = createProgram({ fragment: MARBLE })

/** Paper first, then the inks in the order that `bath.ts` counts them. */
function inksOf(palette: Palette) {
  const { dark, colors } = palette
  return [
    dark ? colors["primary-1"] : colors.card,
    colors.primary,
    colors[accentOf(palette)],
    dark ? colors["primary-4"] : colors["primary-12"],
    dark ? colors["primary-12"] : colors["primary-5"],
    popsOf(palette)[0],
  ].flatMap(rgb)
}

export async function open(): Promise<Reel> {
  return {
    scenes: SCENES,
    still: 8.8,
    draw(stage, time) {
      const { width, height, palette } = stage
      const { dark, colors } = palette
      const unit = Math.sqrt(width * height)
      const bath = {
        halfWidth: width / unit / 2,
        halfHeight: height / unit / 2,
      }
      const steps = stepsAt(time, bath)
      const ripples = ripplesAt(time, bath)
      const teeth = teethAt(time, bath)
      const styluses = stylusesAt(time, bath)
      paint(stage, () =>
        marble.draw({
          time,
          front: FRONT,
          dark: Number(dark),
          count: steps.length,
          steps: steps.flat(),
          inks: inksOf(palette),
          gap: rgb(dark ? colors["primary-12"] : colors.card),
          rippleCount: ripples.length,
          ...(ripples.length > 0 && { ripples: ripples.flat() }),
          stylusCount: styluses.length,
          ...(styluses.length > 0 && { styluses: styluses.flat() }),
          combCount: teeth.length,
          ...(teeth.length > 0 && { teeth: teeth.flat() }),
        })
      )
    },
  }
}
