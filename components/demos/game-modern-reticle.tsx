"use client"

import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

/** How the crosshair looks. All lengths in pixels. */
export interface Reticle {
  gap: number
  length: number
  weight: number
  hasDot: boolean
  hasRing: boolean
  /** Without the upper line, like a T. */
  isTee: boolean
  tone: keyof typeof TONES
}

export const TONES = {
  foreground: "text-foreground",
  primary: "text-primary",
  highlight: "text-highlight",
}

/** The editor below the game and the game itself share one crosshair. */
export const useReticle = createSharedState<Reticle>({
  gap: 5,
  length: 9,
  weight: 2,
  hasDot: true,
  hasRing: false,
  isTee: false,
  tone: "foreground",
})

/** The crosshair itself. A rim in the color of the ground keeps it visible on anything. */
export function ReticleMark({
  reticle,
  className,
}: {
  reticle: Reticle
  className?: string
}) {
  const { gap, length, weight, hasDot, hasRing, isTee, tone } = reticle
  const arms = [0, 90, 180, 270].filter((turn) => !(isTee && turn === 0))
  const shapes = (rim: number) => (
    <>
      {arms.map((turn) => (
        <rect
          key={turn}
          x={-weight / 2 - rim}
          y={-gap - length - rim}
          width={weight + rim * 2}
          height={length + rim * 2}
          transform={`rotate(${turn})`}
        />
      ))}
      {hasDot && (
        <rect
          x={-weight / 2 - rim}
          y={-weight / 2 - rim}
          width={weight + rim * 2}
          height={weight + rim * 2}
        />
      )}
      {hasRing && (
        <circle
          r={gap + length + 4}
          fill="none"
          stroke="currentColor"
          strokeWidth={Math.max(1, weight - 1) + rim * 2}
        />
      )}
    </>
  )
  return (
    <svg
      viewBox="-40 -40 80 80"
      aria-hidden
      className={cn("size-20 overflow-visible", className)}
    >
      <g className="fill-current text-background opacity-70">{shapes(1)}</g>
      <g className={cn("fill-current", TONES[tone])}>{shapes(0)}</g>
    </svg>
  )
}
