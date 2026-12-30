import { DRONES } from "@/components/graphics/scenes/hangar/flight"
import type { Kind, Name } from "@/components/graphics/scenes/hangar/events"
import { open } from "@/components/graphics/scenes/hangar/scene"
import type { Spot } from "@/components/graphics/scenes/scene"

import { SQUAD, type Ability, type Loadout } from "./game-modern-data"
import {
  equip,
  fire,
  nova,
  reload,
  spend,
  touch,
  type Aim,
} from "./game-modern-moves"
import { next, say, start } from "./game-modern-rules"
import { type State } from "./game-modern-state"
import { step } from "./game-modern-time"
import { Game } from "./game-engine"

type Point = { x: number; y: number }
type Spots = Partial<Record<Name, Spot>>

/** Seconds of play. Only what happens is kept in the state, never the time itself. */
let clock = 0
/** The stage that was measured last, for finding what a shot hits. */
const stage = { width: 1110, height: 700 }
/** Where the cannon points on the stage, from 0 to 1. Too lively for the state. */
const aim: Point = { x: 0.5, y: 0.44 }
const watchers = new Set<(aim: Point, glides: boolean) => void>()
let isHeld = false
/** When the cannon that plays by itself does its next thing, and shots left in its burst. */
const auto = { at: 1.5, burst: 0 }
const calm =
  typeof matchMedia === "function"
    ? matchMedia("(prefers-reduced-motion: reduce)")
    : undefined

export const game: Game<State, Kind, Name> = new Game({
  initial: start(),
  open,
  pass,
})

/** Shows in the scene what a change brought. */
function told(before: State, after: State) {
  if (after !== before)
    for (const { kind, ...blow } of after.happened) game.react(kind, blow)
  return after
}

function point(to: Point, glides: boolean) {
  Object.assign(aim, to)
  watchers.forEach((watcher) => watcher(aim, glides))
  game.look(to.x * 2 - 1, to.y * 2 - 1)
}

/** Follows where the cannon points. `glides` is set while it moves by itself. */
export function watchAim(watcher: (aim: Point, glides: boolean) => void) {
  watchers.add(watcher)
  watcher(aim, false)
  return () => {
    watchers.delete(watcher)
  }
}

/** Where things are on the stage right now. All instruments ask, but only the first one looks. */
const seen = { time: -1, spots: {} as Spots }
export function sighted() {
  // Without motion time stands still, but drones still come and go.
  if (calm?.matches || seen.time !== game.projector.time)
    Object.assign(seen, { time: game.projector.time, spots: game.spots(stage) })
  return { spots: seen.spots, aspect: stage.width / stage.height, ...stage }
}

/** Seconds of play so far, for clocks that count by themselves. */
export const now = () => clock

/** What stands where the cannon points, and how far off its middle. */
function sight(at: Point): Aim {
  const spots: Spots = game.spots(stage)
  const aspect = stage.width / stage.height
  let found: Aim = { at }
  for (const name of DRONES) {
    const spot = spots[name]
    if (!spot) continue
    const off =
      Math.hypot((at.x - spot.x) * aspect, at.y - spot.y) / spot.radius
    if (off < 1.3 && off < (found.off ?? 9)) found = { at, target: name, off }
  }
  return found
}

/** The cannon plays by itself: it turns to a drone, fires short bursts, and uses what is ready. */
function autoplay(state: State): State {
  if (clock < auto.at || state.phase !== "hold") return state
  const spots: Spots = game.spots(stage)
  const here = DRONES.filter((name) => state.foes[name].isHere && spots[name])
  auto.at = clock + 0.45
  if (!here.length) return state
  // It goes for the weakest drone, and only sometimes for the one that is about to fire.
  const charging = here.find((name) => state.foes[name].charge)
  const weakest = here.reduce((best, name) =>
    state.foes[name].health < state.foes[best].health ? name : best
  )
  const target = charging && auto.burst % 3 === 0 ? charging : weakest
  const spot = spots[target]!
  const aspect = stage.width / stage.height
  if (
    Math.hypot((aim.x - spot.x) * aspect, aim.y - spot.y) >
    spot.radius * 1.1
  ) {
    point({ x: spot.x, y: spot.y }, true)
    auto.at = clock + 0.36
    auto.burst = 3 + Math.floor(Math.random() * 3)
    return state
  }
  if (
    state.abilities.arc.charges &&
    here.some((name) => state.foes[name].charge) &&
    Math.random() < 0.5
  )
    return spend(state, clock, "arc")
  if (state.abilities.pulse.charges === 2 && here.length > 1)
    return spend(state, clock, "pulse")
  if (state.abilities.patch.charges && state.you.shield < 30)
    return spend(state, clock, "patch")
  if (state.nova >= 100 && here.length > 1) return nova(state, clock)
  // Not every shot of a burst lands in the middle, and some miss.
  const wide = spot.radius * 1.5
  const at = {
    x: spot.x + ((Math.random() - 0.5) * wide) / aspect,
    y: spot.y + (Math.random() - 0.5) * wide,
  }
  auto.at = clock + (--auto.burst > 0 ? 0.18 : 0.8 + Math.random() * 0.7)
  point(at, true)
  return fire(state, clock, sight(at), Math.random())
}

function pass(state: State, seconds: number) {
  // Without motion nothing happens until somebody plays.
  if (calm?.matches && state.isAuto) return state
  clock += seconds
  const stepped = told(state, step(state, clock, Math.random))
  if (stepped.isAuto) return told(stepped, autoplay(stepped))
  return isHeld
    ? told(stepped, fire(stepped, clock, sight(aim), Math.random()))
    : stepped
}

/** Something the visitor does. It also takes the game out of playing itself. */
function play(move: (state: State) => State) {
  game.set((state) => {
    const mine = touch(state, clock)
    return told(mine, move(mine))
  })
}

const shoot = () =>
  play((state) => fire(state, clock, sight(aim), Math.random()))

/** For the stage: the pointer aims, a press fires and keeps firing while it is held. */
export const pointer = {
  onPointerMove(event: React.PointerEvent<HTMLElement>) {
    if (game.state.isAuto) return
    const box = event.currentTarget.getBoundingClientRect()
    point(
      {
        x: (event.clientX - box.left) / box.width,
        y: (event.clientY - box.top) / box.height,
      },
      false
    )
  },
  onPointerDown(event: React.PointerEvent<HTMLElement>) {
    // Buttons of the HUD do their own thing.
    if (event.target instanceof Element && event.target.closest("button"))
      return
    const box = event.currentTarget.getBoundingClientRect()
    Object.assign(stage, { width: box.width, height: box.height })
    point(
      {
        x: (event.clientX - box.left) / box.width,
        y: (event.clientY - box.top) / box.height,
      },
      false
    )
    isHeld = true
    shoot()
  },
  onPointerUp: () => {
    isHeld = false
  },
  onPointerLeave: () => {
    isHeld = false
  },
}

export const cast = (ability: Ability) =>
  play((state) => spend(state, clock, ability))
export const overload = () => play((state) => nova(state, clock))
export const swap = () => play((state) => reload(state, clock))

export const keys: Record<string, () => void> = {
  q: () => cast("pulse"),
  e: () => cast("patch"),
  f: () => cast("arc"),
  x: overload,
  r: swap,
  " ": shoot,
}

/** The stage has this size now. */
export function measure(width: number, height: number) {
  Object.assign(stage, { width, height })
  seen.time = -1
}

/** Other parts on the cannon, from the loadout below the game. */
export const mount = (loadout: Loadout) =>
  game.set((state) => equip(state, clock, loadout))

/** Somebody of the squad says something: it shows next to them and in the feed. Vita is 0. */
export const speak = (member: number, text: string) =>
  game.set((state) =>
    next(state, clock, {
      squad: state.squad.map((mate, index) =>
        index === member
          ? { ...mate, says: text, saysUntil: clock + 3.5 }
          : mate
      ),
      feed: say(state, SQUAD[member].name, `says: ${text}`),
    })
  )
