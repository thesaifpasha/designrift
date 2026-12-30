import { paint } from "../../film/gl"
import type { Point } from "../../film/stage"
import type { Scene, Spot } from "../scene"

import { lightsOf, tintOf } from "./lights"
import { dustOf, movesOf, type Kind, type Log, type Name } from "./moves"
import { loadPass } from "./plates"
import { ASPECT, AT } from "./render"
import { pass } from "./shader"

export type { Kind, Name } from "./moves"

/** A little more than the stage, so nothing shows its edge when the view moves. */
const ZOOM = 1.04
const EDGE = 0.014
/** What a narrow or a flat stage keeps in its middle: the skull and the ribs. */
const FOCUS = { x: 0.47, y: 0.53 }

const hold = (focus: number, half: number) =>
  half + EDGE > 0.5
    ? 0.5
    : Math.min(Math.max(focus, half + EDGE), 1 - half - EDGE)

/** Which part of the render a stage shows: its middle, and pixels per height. */
function viewOf({ width, height }: { width: number; height: number }) {
  const scale = Math.max(width / ASPECT, height) * ZOOM
  return [
    hold(FOCUS.x, width / (scale * ASPECT) / 2),
    hold(FOCUS.y, height / scale / 2),
    scale,
  ]
}

/**
 * A frozen mountain pass at night, or on a pale day in light mode. Hollowtusk, the
 * skeleton of a woolly mammoth, stands under a broken arch in front of the moon.
 * The skeleton was scanned by the Smithsonian (USNM V23792, CC0).
 */
export async function open(): Promise<Scene<Kind, Name>> {
  const plates = await loadPass()
  const log: Log = {}
  const aim = { x: 0, y: 0 }
  const gaze = { x: 0, y: 0 }
  let seen = 0

  const inRender = (
    stage: { width: number; height: number },
    { x, y }: Point
  ): [number, number] => {
    const [left, top, scale] = viewOf(stage)
    return [
      left + ((x - 0.5) * stage.width) / (scale * ASPECT),
      top + ((y - 0.5) * stage.height) / scale,
    ]
  }
  const onStage = (
    stage: { width: number; height: number },
    [x, y]: number[],
    radius: number
  ): Spot => {
    const [left, top, scale] = viewOf(stage)
    return {
      x: 0.5 + ((x - left) * scale * ASPECT) / stage.width,
      y: 0.5 + ((y - top) * scale) / stage.height,
      radius: (radius * scale) / stage.height,
    }
  }

  return {
    scenes: [{ name: "Fight", length: 3600 }],
    still: 3,
    draw(stage, time) {
      // The view follows the pointer softly, however fast the pictures come.
      const follow = 1 - Math.exp(-Math.min(Math.max(time - seen, 0), 0.1) * 5)
      seen = time
      gaze.x += (aim.x - gaze.x) * follow
      gaze.y += (aim.y - gaze.y) * follow

      const lights = lightsOf(stage.palette)
      const blow = (
        log.great && (!log.cast || log.great.time > log.cast.time)
          ? log.great
          : log.cast
      )?.blow
      const goal = blow?.at
        ? inRender(stage, blow.at)
        : AT[blow?.target ?? "skull"]
      const { core, spell, ...moves } = movesOf(log, time, goal)
      const tint = tintOf(stage.palette, blow?.token)
      const fire = [
        1 + 0.16 * Math.sin(time * 9.1) + 0.1 * Math.sin(time * 14.7),
        1 + 0.16 * Math.sin(time * 8.3 + 2) + 0.1 * Math.sin(time * 13.1),
      ]
      paint(stage, () =>
        pass.draw({
          ...plates,
          ...lights.uniforms,
          ...moves,
          time,
          view: viewOf(stage),
          look: [gaze.x, gaze.y],
          lamps: [
            ...lights.moon,
            ...lights.sky,
            ...lights.core.map((part) => part * core),
            ...lights.fire,
            ...tint.map((part) => part * spell),
          ],
          flicker: fire,
        })
      )
    },
    spots(stage, time) {
      if (dustOf(log, time) >= 1) return {}
      return {
        skull: onStage(stage, AT.skull, 0.09),
        core: onStage(stage, AT.core, 0.1),
      }
    },
    react(kind, time, blow = {}) {
      log[kind] = { time, blow }
      // Whichever came last counts, even if both are long over.
      if (kind === "rise") delete log.fall
      if (kind === "fall") delete log.rise
    },
    look(x, y) {
      aim.x = x
      aim.y = y
    },
  }
}
