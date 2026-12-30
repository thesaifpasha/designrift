"use client"

import { useMemo } from "react"

import { cn } from "@/lib/utils"

import { useMotion } from "./game-modern-frame"

/**
 * A bar that runs for as long as something takes: a cooldown, a reload, a drone
 * that charges, the time until the gate closes. It gets the end and the length,
 * never a number per frame, and knows how much is over when it appears.
 */
export function Sweep({
  stamp,
  until,
  seconds,
  drains = false,
  upright = false,
  className,
}: {
  /** The time of the game right now, and when the bar is done. */
  stamp: number
  until: number
  /** How long the whole run takes. */
  seconds: number
  /** From full to empty instead of from empty to full. */
  drains?: boolean
  /** From the bottom up instead of from the left. */
  upright?: boolean
  className?: string
}) {
  const left = Math.max(0, until - stamp)
  const done = Math.min(1, Math.max(0, 1 - left / seconds))
  const [from, to] = drains ? [1 - done, 0] : [done, 1]
  const frames = useMemo(() => {
    const scale = (share: number) => (upright ? `1 ${share}` : `${share} 1`)
    return [{ scale: scale(from) }, { scale: scale(to) }]
  }, [from, to, upright])
  const ref = useMotion<HTMLSpanElement>(frames, {
    ms: left * 1000,
    on: until,
    fill: "both",
    ease: "linear",
  })
  return (
    <span
      ref={ref}
      style={{ scale: upright ? `1 ${to}` : `${to} 1` }}
      className={cn(
        "block",
        upright ? "origin-bottom" : "origin-left",
        className
      )}
    />
  )
}
