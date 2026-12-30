import { useEffect, useSyncExternalStore } from "react"

import { Projector } from "@/components/graphics/film/projector"
import type { Blow, Scene } from "@/components/graphics/scenes/scene"

import { useReducedMotion } from "./use-reduced-motion"

/** Seconds between two steps when nothing moves on its own. */
const CALM_STEP = 0.1
/** After so many seconds nothing in a scene moves anymore because of what happened. */
const LONG_OVER = 60

/**
 * A game that is being played. It lives outside of React, so both halves of a
 * comparison show the same one, and it waits while nobody looks at it.
 */
export class Game<State, Kind extends string, Name extends string> {
  readonly projector = new Projector()
  #state: State
  #scene?: Scene<Kind, Name>
  #opening?: Promise<void>
  #listeners = new Set<() => void>()
  /** How many screens show it. */
  #players = 0
  #isCalm = false
  #stop = () => {}
  readonly #open: () => Promise<Scene<Kind, Name>>
  readonly #pass: (state: State, seconds: number) => State

  constructor({
    initial,
    open,
    pass,
  }: {
    initial: State
    open: () => Promise<Scene<Kind, Name>>
    /** What time does to the game. Gives back the same state if nothing changed. */
    pass: (state: State, seconds: number) => State
  }) {
    this.#state = initial
    this.#open = open
    this.#pass = pass
  }

  get state() {
    return this.#state
  }

  /** Changes something, from a click or a key for example. */
  set(change: (state: State) => State) {
    const next = change(this.#state)
    if (next === this.#state) return
    this.#state = next
    this.#listeners.forEach((listener) => listener())
  }

  /**
   * Shows in the scene what just happened. Without motion it is long over: no
   * flash and no shaking, only what it changed remains.
   */
  react(kind: Kind, blow?: Blow & { target?: Name }) {
    const { time } = this.projector
    this.#scene?.react(kind, this.#isCalm ? time - LONG_OVER : time, blow)
    if (this.#isCalm) this.projector.refresh()
  }

  look(x: number, y: number) {
    if (!this.#isCalm) this.#scene?.look(x, y)
  }

  /** Where things are in the picture, for marks on top of it. */
  spots(stage: { width: number; height: number }) {
    return this.#scene?.spots(stage, this.projector.time) ?? {}
  }

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener)
    return () => {
      this.#listeners.delete(listener)
    }
  }

  /** Plays until the returned function runs. The first one to come starts it. */
  start(isCalm: boolean) {
    this.#opening ??= this.#open().then((scene) => {
      this.#scene = scene
      this.projector.show(scene)
      if (this.#isCalm) this.projector.seek(scene.still)
    })
    if (this.#players++ === 0) this.#run(isCalm)
    return () => {
      if (--this.#players === 0) this.#stop()
    }
  }

  #run(isCalm: boolean) {
    this.#isCalm = isCalm
    const step = (seconds: number) =>
      this.set((state) => this.#pass(state, seconds))
    if (isCalm) {
      if (this.#scene) this.projector.seek(this.#scene.still)
      const timer = setInterval(step, CALM_STEP * 1000, CALM_STEP)
      this.#stop = () => clearInterval(timer)
      return
    }
    let last = this.projector.time
    const quiet = this.projector.listen(() => {
      const { time, length } = this.projector
      // The scene starts over at its end, but the game goes on.
      const passed = (time - last + length) % length
      last = time
      step(passed)
    })
    this.projector.play()
    this.#stop = () => {
      quiet()
      this.projector.pause()
    }
  }
}

/** The state of a game, and time passes in it as long as this is on screen. */
export function useGame<State, Kind extends string, Name extends string>(
  game: Game<State, Kind, Name>
) {
  const reduced = useReducedMotion()
  useEffect(() => game.start(reduced), [game, reduced])
  const read = () => game.state
  return useSyncExternalStore(game.subscribe, read, read)
}
