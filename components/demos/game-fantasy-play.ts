import { useSyncExternalStore } from "react"

import {
  open,
  type Kind,
  type Name,
} from "@/components/graphics/scenes/pass/scene"

import { Game } from "./game-engine"
import { act, type World } from "./game-fantasy-deeds"
import { PATIENCE, REST, advance, begin } from "./game-fantasy-fight"
import { HERO, type Hero } from "./game-fantasy-gear"
import type { Deed } from "./game-fantasy-rules"

/**
 * The time of the fight in seconds. It stands still while nobody looks, and with
 * reduced motion also while nobody plays. Only effects and handlers read it.
 */
export const clock = { now: 0, calm: false }

/** The last thing the scene was told about. */
let shown = 0

function show(world: World) {
  for (const { id, kind, light, power, target } of world.fight.cues) {
    if (id <= shown) continue
    shown = id
    game.react(kind, { token: light, power, target })
  }
  return world
}

export const game: Game<World, Kind, Name> = new Game({
  initial: { fight: begin(1, 0, HERO), hero: HERO },
  open,
  pass(world, seconds) {
    if (clock.calm && clock.now - world.fight.touched > PATIENCE) return world
    clock.now += seconds
    return show(advance(world, clock.now))
  },
})

/** A key or a button of the visitor. From then on the stars keep out of it. */
export const press = (deed: Deed) =>
  game.set((world) => show(act(world, deed, clock.now)))

/** Skips the rest after a won fight. */
export const fightAgain = () =>
  game.set((world) => {
    const { fight } = world
    if (fight.stage !== "won") return world
    const since = clock.now - REST
    return { ...world, fight: { ...fight, since, wake: clock.now } }
  })

/** Changes what the mage wears or knows. */
export const equip = (how: (hero: Hero) => Hero) =>
  game.set((world) => {
    const hero = how(world.hero)
    return hero === world.hero ? world : { ...world, hero }
  })

/** A part of the world. Whoever uses it draws again only when that part changes. */
export function useWorld<Part>(select: (world: World) => Part) {
  const read = () => select(game.state)
  return useSyncExternalStore(game.subscribe, read, read)
}
