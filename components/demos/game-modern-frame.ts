"use client"

import { useEffect, useRef } from "react"

import type { Name } from "@/components/graphics/scenes/hangar/events"
import type { Spot } from "@/components/graphics/scenes/scene"

import { game, measure, sighted } from "./game-modern-play"

export interface Sight {
  spots: Partial<Record<Name, Spot>>
  width: number
  height: number
  aspect: number
}

/**
 * Runs with every picture of the scene, for marks that follow what moves. React
 * never hears of it: `follow` moves elements by itself. It has to keep its identity.
 */
export function useSight(follow: (sight: Sight) => void) {
  useEffect(() => {
    const run = () => follow(sighted())
    run()
    const quiet = game.projector.listen(run)
    // Without motion the scene stands still, but the game may still change.
    const deaf = game.subscribe(run)
    return () => {
      quiet()
      deaf()
    }
  }, [follow])
}

/** For an element as large as the stage: tells the game its size, so marks land right. */
export function useStageSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const sized = new ResizeObserver(([{ contentRect }]) => {
      measure(contentRect.width, contentRect.height)
      game.projector.refresh()
    })
    sized.observe(ref.current!)
    return () => sized.disconnect()
  }, [])
  return ref
}

const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Plays keyframes on an element each time `on` changes, for as long as given.
 * With reduced motion only what doesn't move plays: opacity.
 */
export function useMotion<T extends Element>(
  keyframes: Keyframe[],
  {
    ms,
    on,
    delay = 0,
    fill = "none",
    repeat = 1,
    ease = "ease-out",
  }: {
    ms: number
    on: unknown
    delay?: number
    fill?: FillMode
    repeat?: number
    ease?: string
  }
) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const moves = keyframes.some(
      (frame) => "translate" in frame || "scale" in frame || "rotate" in frame
    )
    if (ms <= 0 || (moves && isCalm())) return
    const motion = ref.current?.animate(keyframes, {
      duration: ms,
      delay,
      fill,
      iterations: repeat,
      direction: repeat > 1 ? "alternate" : "normal",
      easing: ease,
    })
    return () => motion?.cancel()
  }, [keyframes, ms, on, delay, fill, repeat, ease])
  return ref
}
