"use client"

import { useCallback, useRef } from "react"

import { DRONES } from "@/components/graphics/scenes/hangar/flight"
import { metersTo } from "@/components/graphics/scenes/hangar/scene"
import { cn } from "@/lib/utils"

import { SQUAD } from "./game-modern-data"
import { useMotion, useSight, type Sight } from "./game-modern-frame"
import { Caption, DIGITS, Plate, Segments } from "./game-modern-parts"
import type { Line, State } from "./game-modern-state"

/** The squad at the upper left: who is there, how they are, and what they call out. */
export function Squad({ state }: { state: State }) {
  return (
    <div className="flex flex-col items-start gap-1">
      {SQUAD.map(({ name, role, tag }, index) => {
        const mate = state.squad[index]
        const says = mate.saysUntil > state.stamp ? mate.says : ""
        return (
          <div key={name} className="flex items-center gap-1.5">
            <Plate
              glass
              cut={index === 0 ? "top" : "none"}
              size={8}
              className="flex w-36 items-center gap-2 py-1 pr-3 pl-1.5 @max-2xl/stage:w-auto @max-2xl/stage:pr-2"
            >
              <span
                className={cn(
                  DIGITS,
                  "grid h-6 w-7 place-items-center text-[0.625rem]",
                  mate.health < 50
                    ? "bg-destructive text-background"
                    : "bg-primary text-primary-foreground"
                )}
              >
                {tag}
              </span>
              <div className="min-w-0 flex-1 @max-2xl/stage:hidden">
                <p className="flex items-baseline justify-between gap-2 text-xs leading-tight font-semibold">
                  {name}
                  <span className="text-[0.625rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    {role}
                  </span>
                </p>
                <Segments
                  label={`${name}, health`}
                  value={mate.health}
                  most={100}
                  count={5}
                  fill={mate.health < 50 ? "destructive" : "foreground"}
                  className="mt-1 h-1 gap-0.5 px-0.5"
                />
              </div>
            </Plate>
            {says && <Callout key={says + mate.saysUntil} text={says} />}
          </div>
        )
      })}
    </div>
  )
}

const SLIDE_IN = [
  { opacity: 0, translate: "-0.5rem 0" },
  { opacity: 1, translate: "0 0" },
]

function Callout({ text }: { text: string }) {
  const ref = useMotion<HTMLDivElement>(SLIDE_IN, { ms: 180, on: text })
  return (
    <div ref={ref}>
      <Plate
        glass
        tone="popover"
        cut="bottom"
        size={6}
        className="px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
      >
        {text}
      </Plate>
    </div>
  )
}

/** Meters to pixels on the map, the half angle of its fan, and where we stand on it. */
const SCALE = 1.5
const FAN = 48
const [HOME_X, HOME_Y] = [60, 86]
const SWEEP = [{ rotate: `${-FAN}deg` }, { rotate: `${FAN}deg` }]
const arc = (meters: number) => {
  const [x, y] = [
    Math.sin((FAN * Math.PI) / 180) * meters * SCALE,
    Math.cos((FAN * Math.PI) / 180) * meters * SCALE,
  ]
  return `M${HOME_X - x} ${HOME_Y - y} A${meters * SCALE} ${meters * SCALE} 0 0 1 ${HOME_X + x} ${HOME_Y - y}`
}

/** A small map seen from above: we at the bottom, the gate as the far arc, drones as marks. */
export function Radar({ state }: { state: State }) {
  const blips = useRef<(SVGGElement | null)[]>([])
  const follow = useCallback(({ spots, aspect }: Sight) => {
    DRONES.forEach((name, index) => {
      const blip = blips.current[index]
      const spot = spots[name]
      if (!blip) return
      blip.style.display = spot ? "" : "none"
      if (!spot) return
      const angle = ((spot.x - 0.5) * 80 * Math.PI) / 180
      const far = Math.min(54, metersTo(name, spot, aspect)) * SCALE
      blip.style.translate = `${(HOME_X + Math.sin(angle) * far).toFixed(1)}px ${(HOME_Y - Math.cos(angle) * far).toFixed(1)}px`
    })
  }, [])
  useSight(follow)
  const sweep = useMotion<SVGLineElement>(SWEEP, {
    ms: 2600,
    on: 0,
    repeat: Infinity,
    ease: "ease-in-out",
  })
  return (
    <Plate glass cut="top" size={12} className="w-34 p-1.5 pb-1">
      <svg
        viewBox="0 0 120 92"
        aria-hidden
        className="block w-full overflow-hidden"
      >
        <path
          d={`${arc(50)} L${HOME_X} ${HOME_Y} Z`}
          className="fill-foreground opacity-[0.07]"
        />
        {[15, 30].map((meters) => (
          <path
            key={meters}
            d={arc(meters)}
            fill="none"
            className="stroke-foreground opacity-30"
            strokeWidth="0.6"
          />
        ))}
        <path
          d={arc(50)}
          fill="none"
          className="stroke-foreground"
          strokeWidth="1.4"
        />
        <line
          ref={sweep}
          x1={HOME_X}
          y1={HOME_Y}
          x2={HOME_X}
          y2={HOME_Y - 50 * SCALE}
          style={{ transformOrigin: `${HOME_X}px ${HOME_Y}px` }}
          className="stroke-primary opacity-70"
          strokeWidth="1"
        />
        <path
          d="m0-3.500 3.500 3.500-3.500 3.500-3.500-3.500Z"
          transform={`translate(${HOME_X - 5.6} ${HOME_Y - 25.5})`}
          className={state.relay < 40 ? "fill-destructive" : "fill-primary"}
        />
        {DRONES.map((name, index) => (
          <g
            key={name}
            ref={(element) => {
              blips.current[index] = element
            }}
            style={{ display: "none" }}
          >
            <path
              d="M0-4 3.500 3h-7Z"
              className={cn(
                "fill-destructive",
                state.foes[name].charge && "animate-pulse"
              )}
            />
          </g>
        ))}
        <path
          d={`M${HOME_X} ${HOME_Y - 5} l4 6 h-8Z`}
          className="fill-foreground"
        />
      </svg>
      <div className="flex items-center justify-between px-1">
        <Caption>Bay 07</Caption>
        <span className={cn(DIGITS, "text-[0.625rem] text-muted-foreground")}>
          50 M
        </span>
      </div>
    </Plate>
  )
}

const DOTS = {
  good: "bg-success",
  bad: "bg-destructive",
  plain: "bg-muted-foreground",
}
const SLIDE_LEFT = [
  { opacity: 0, translate: "0.75rem 0" },
  { opacity: 1, translate: "0 0" },
]

function FeedLine({ line, isOld }: { line: Line; isOld: boolean }) {
  const ref = useMotion<HTMLLIElement>(SLIDE_LEFT, { ms: 200, on: line.id })
  return (
    <li ref={ref} className={cn(isOld && "@max-2xl/stage:hidden")}>
      <Plate
        glass
        cut="none"
        className="flex items-center gap-1.5 py-0.5 pr-2 pl-1.5 text-[0.6875rem] whitespace-nowrap"
      >
        <span className={cn("size-1.5 rotate-45", DOTS[line.tone])} />
        <span className="font-semibold">{line.who}</span>
        <span className="text-muted-foreground">{line.text}</span>
      </Plate>
    </li>
  )
}

/** What just happened, the newest at the bottom. Old lines leave at once, they never stand half faded. */
export function Feed({ lines }: { lines: Line[] }) {
  const shown = lines.slice(-3)
  // A narrow stage has room for the two newest only.
  return (
    <ul aria-label="What happened" className="flex flex-col items-end gap-0.5">
      {shown.map((line, index) => (
        <FeedLine key={line.id} line={line} isOld={index < shown.length - 2} />
      ))}
    </ul>
  )
}
