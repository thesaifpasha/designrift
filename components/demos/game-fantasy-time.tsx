"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import { clock } from "./game-fantasy-play"
import type { Span } from "./game-fantasy-rules"

/**
 * Lets an element move for as long as something lasts in the fight, such as a
 * spell that rests. It starts wherever the fight is right now, so a screen that
 * opens later shows the same. With reduced motion the element stays as it is.
 */
export function useSpan<Element extends HTMLElement | SVGElement>(
  span: Span | undefined,
  /** Must keep its identity. */
  keyframes: Keyframe[]
) {
  const ref = useRef<Element>(null)
  const [from, until] = [span?.from, span?.until]
  useEffect(() => {
    const element = ref.current
    if (!element || from === undefined || until === undefined) return
    if (clock.calm || until <= clock.now) return
    const motion = element.animate(keyframes, {
      duration: (until - from) * 1000,
      fill: "both",
    })
    motion.currentTime = (clock.now - from) * 1000
    return () => motion.cancel()
  }, [from, until, keyframes])
  return ref
}

/** Plays a short motion every time `key` changes, but not when it first appears. */
export function useBeat<Element extends HTMLElement | SVGElement>(
  key: unknown,
  /** Must keep its identity. */
  keyframes: Keyframe[],
  duration = 220
) {
  const ref = useRef<Element>(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (clock.calm) return
    const motion = ref.current?.animate(keyframes, {
      duration,
      easing: "cubic-bezier(0.23, 1, 0.32, 1)",
    })
    return () => motion?.cancel()
  }, [key, keyframes, duration])
  return ref
}

const DRAIN = [{ scale: "1 1" }, { scale: "0 1" }]

/** Something that lies on somebody for a while, and runs out. */
export function Mark({
  span,
  label,
  className = "bg-info/25",
}: {
  span: Span
  label: string
  /** The color of what runs out. */
  className?: string
}) {
  const ref = useSpan<HTMLSpanElement>(span, DRAIN)
  return (
    <span className="relative overflow-hidden rounded-sm border border-(--metal) bg-popover px-1.5 py-1 text-[0.625rem] leading-none font-medium tracking-[0.14em] text-popover-foreground uppercase">
      <span
        ref={ref}
        className={cn("absolute inset-0 origin-left", className)}
      />
      <span className="relative">{label}</span>
    </span>
  )
}
