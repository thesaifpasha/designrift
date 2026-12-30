"use client"

import { useEffect, useId, useRef } from "react"

import { cn } from "@/lib/utils"

import { Caption, SKIN, TONES, type Tone } from "./game-fantasy-parts"
import { clock } from "./game-fantasy-play"

const WAVE =
  "M-100 0c12.5-5 25-5 37.5 0s25 5 37.5 0 25-5 37.5 0 25 5 37.5 0 25-5 37.5 0 25 5 37.5 0V120H-100Z"

/**
 * A ball of glass in a forged setting, filled as far as the mage is. The liquid
 * moves, and what was just lost stays for a moment as a paler one behind it.
 */
export function Vessel({
  value,
  max,
  tone,
  label,
  tag,
  className,
}: {
  value: number
  max: number
  tone: Tone
  label: string
  /** What stands below it instead of the number. */
  tag?: React.ReactNode
  className?: string
}) {
  const id = useId()
  const waves = useRef<SVGGElement>(null)
  const share = Math.min(1, Math.max(0, value / max))
  const level = { translate: `0 ${88 - share * 78}px` }

  useEffect(() => {
    if (clock.calm) return
    const [front, back] = waves.current!.children
    const sway = { duration: 5200, iterations: Infinity }
    const motions = [
      front.animate([{ translate: "0" }, { translate: "75px" }], sway),
      back.animate([{ translate: "75px" }, { translate: "0" }], {
        ...sway,
        duration: 7600,
      }),
    ]
    return () => motions.forEach((motion) => motion.cancel())
  }, [])

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={cn(
        SKIN,
        TONES[tone],
        "relative flex flex-col items-center",
        className
      )}
    >
      <svg aria-hidden viewBox="0 0 100 100" className="w-full">
        <defs>
          <clipPath id={`${id}c`}>
            <circle cx="50" cy="50" r="40" />
          </clipPath>
          <radialGradient id={`${id}g`} cx="0.34" cy="0.28" r="0.75">
            <stop
              offset="0"
              stopColor="var(--card-foreground)"
              stopOpacity="0.55"
            />
            <stop
              offset="0.3"
              stopColor="var(--card-foreground)"
              stopOpacity="0.05"
            />
            <stop offset="0.75" stopColor="var(--card)" stopOpacity="0.1" />
            <stop offset="1" stopColor="var(--card)" stopOpacity="0.7" />
          </radialGradient>
          <linearGradient id={`${id}m`} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" stopColor="var(--metal-hi)" />
            <stop offset="0.45" stopColor="var(--metal)" />
            <stop offset="1" stopColor="var(--metal-lo)" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="45" fill="var(--metal-lo)" />
        <circle cx="50" cy="50" r="40" fill="var(--card)" />
        <g clipPath={`url(#${id}c)`}>
          <g
            style={level}
            className="transition-[translate] delay-300 duration-700 ease-out motion-reduce:transition-none"
          >
            <rect
              x="0"
              y="0"
              width="100"
              height="120"
              fill="var(--foreground)"
              opacity="0.5"
            />
          </g>
          <g
            ref={waves}
            style={level}
            className="transition-[translate] duration-300 ease-out motion-reduce:transition-none"
          >
            <path d={WAVE} fill="var(--tone)" />
            <path
              d={WAVE}
              fill="var(--tone)"
              opacity="0.55"
              transform="translate(0 -3)"
            />
          </g>
          <circle cx="50" cy="50" r="40" fill={`url(#${id}g)`} />
          <path
            d="M20 40a32 32 0 0 1 20-21"
            fill="none"
            stroke="var(--card-foreground)"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M70 76a32 32 0 0 0 9-12"
            fill="none"
            stroke="var(--card-foreground)"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.3"
          />
        </g>
        <circle
          cx="50"
          cy="50"
          r="42.5"
          fill="none"
          stroke={`url(#${id}m)`}
          strokeWidth="5"
        />
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="var(--metal)"
          strokeWidth="1.8"
          strokeDasharray="1 6.22"
        />
        <path
          d="M50 2.5 53.5 7 50 11.5 46.5 7Z"
          fill="var(--tone)"
          stroke="var(--metal)"
        />
      </svg>
      <span className="-mt-3 flex items-baseline gap-1 rounded-sm border border-(--metal) bg-card px-1.5 py-0.5 text-card-foreground">
        {tag ?? (
          <>
            <span className="font-mono text-xs leading-none font-medium tabular-nums">
              {Math.round(value)}
            </span>
            <Caption className="hidden @2xl/stage:inline">{label}</Caption>
          </>
        )}
      </span>
    </div>
  )
}
