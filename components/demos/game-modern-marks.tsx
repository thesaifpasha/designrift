"use client"

import { useCallback, useEffect, useRef } from "react"

import {
  DRONES,
  type DroneName,
} from "@/components/graphics/scenes/hangar/flight"
import type { Name } from "@/components/graphics/scenes/hangar/events"
import { metersTo } from "@/components/graphics/scenes/hangar/scene"
import { cn } from "@/lib/utils"

import { FOES } from "./game-modern-data"
import {
  useMotion,
  useSight,
  useStageSize,
  type Sight,
} from "./game-modern-frame"
import { FoeIcon, RelayIcon } from "./game-modern-icons"
import { Caption, DIGITS, Gauge, Plate } from "./game-modern-parts"
import { sighted } from "./game-modern-play"
import type { Foe, Mark, State } from "./game-modern-state"
import { Sweep } from "./game-modern-sweep"

const NAMES: Name[] = [...DRONES, "relay"]
/** Half of a label with a name, in pixels. */
const HALF_LABEL = 72
type Found = Partial<
  Record<Name, { box: HTMLElement; range: Element | null } | null>
>

/** Four corners around a drone. They turn to the warning color while it charges. */
function Corners({ isHot }: { isHot: boolean }) {
  const corner = "absolute size-[22%] max-w-3 max-h-3 border-current"
  return (
    <div
      className={cn(
        "absolute top-1/2 left-1/2 size-[calc(var(--r)*2.5)] -translate-1/2 transition-colors duration-150",
        isHot ? "text-destructive" : "text-foreground"
      )}
    >
      <span className={cn(corner, "top-0 left-0 border-t-2 border-l-2")} />
      <span className={cn(corner, "top-0 right-0 border-t-2 border-r-2")} />
      <span className={cn(corner, "bottom-0 left-0 border-b-2 border-l-2")} />
      <span className={cn(corner, "right-0 bottom-0 border-r-2 border-b-2")} />
    </div>
  )
}

/** Name, distance and health of a drone, right where it flies. */
function FoeMark({
  name,
  foe,
  stamp,
}: {
  name: DroneName
  foe: Foe
  stamp: number
}) {
  const { kind, charge } = FOES[name]
  const isMarked = foe.markedUntil > stamp
  return (
    <div data-mark={name} hidden className="absolute top-0 left-0 size-0">
      <Corners isHot={Boolean(foe.charge)} />
      <Plate
        glass
        cut="top"
        size={7}
        className="absolute bottom-[calc(var(--r)*1.25+0.375rem)] left-1/2 flex translate-x-[calc(var(--shift,0px)-50%)] items-center gap-1.5 py-0.5 pr-3 pl-1.5 whitespace-nowrap"
      >
        <FoeIcon
          name={name}
          className={cn(
            "size-3.5",
            foe.charge ? "text-destructive" : "text-foreground"
          )}
        />
        <span className="text-[0.6875rem] font-semibold tracking-wide uppercase">
          {kind} {String(foe.serial).padStart(2, "0")}
        </span>
        <span className={cn(DIGITS, "text-[0.6875rem] text-muted-foreground")}>
          <span data-range />
          <span className="ml-px text-[0.5625rem]">M</span>
        </span>
      </Plate>
      <div className="absolute top-[calc(var(--r)*1.25+0.25rem)] left-1/2 w-[max(3.5rem,calc(var(--r)*2.2))] -translate-x-1/2">
        <Gauge
          share={foe.health / foe.most}
          fill={isMarked ? "highlight" : "foreground"}
          className="h-1 bg-background/70"
        />
        {foe.charge && (
          <Sweep
            stamp={stamp}
            until={foe.charge.until}
            seconds={charge}
            className="mt-0.5 h-0.5 bg-destructive"
          />
        )}
        {(foe.charge || isMarked) && (
          <Plate
            glass
            cut="none"
            className="relative left-1/2 mt-1 w-fit translate-x-[calc(var(--shift,0px)-50%)] px-1.5 py-px whitespace-nowrap"
          >
            <Caption
              className={foe.charge ? "text-destructive" : "text-foreground"}
            >
              {foe.charge
                ? foe.charge.atRelay
                  ? "Aims at relay"
                  : "Aims at you"
                : "Marked"}
            </Caption>
          </Plate>
        )}
      </div>
    </div>
  )
}

const RISE = [
  { translate: "0 0", opacity: 1, scale: 1.25 },
  { translate: "0 -1.25rem", opacity: 1, scale: 1, offset: 0.25 },
  { translate: "0 -2.75rem", opacity: 0, scale: 1 },
]

/** The damage of one hit, flying up from where it landed. */
function Hit({ mark }: { mark: Mark }) {
  const place = useCallback(
    (element: HTMLSpanElement | null) => {
      if (!element) return
      const { spots, width, height } = sighted()
      const at = mark.at ?? spots[mark.target]
      element.hidden = !at
      if (at) element.style.translate = `${at.x * width}px ${at.y * height}px`
    },
    [mark]
  )
  const ref = useMotion<HTMLSpanElement>(RISE, {
    ms: mark.isCritical ? 950 : 750,
    on: mark.id,
    fill: "forwards",
  })
  return (
    <span ref={place} className="absolute top-0 left-0">
      <span
        ref={ref}
        className={cn(
          DIGITS,
          "absolute -top-6 left-2 block px-1.5 leading-tight opacity-0",
          mark.isCritical
            ? "bg-highlight text-base text-highlight-foreground"
            : mark.isOurs
              ? "bg-popover text-sm text-popover-foreground"
              : "bg-muted text-xs text-muted-foreground"
        )}
      >
        {mark.amount}
      </span>
    </span>
  )
}

/** Everything that sticks to something in the hall: brackets, the relay, flying numbers. */
export function Marks({ state }: { state: State }) {
  const layer = useStageSize<HTMLDivElement>()
  const found = useRef<Found>({})
  // The marks are looked up once after each render, not with every picture.
  useEffect(() => {
    for (const name of NAMES) {
      const box = layer.current?.querySelector<HTMLElement>(
        `[data-mark="${name}"]`
      )
      found.current[name] = box && {
        box,
        range: box.querySelector("[data-range]"),
      }
    }
  })
  const follow = useCallback(({ spots, width, height, aspect }: Sight) => {
    for (const name of NAMES) {
      const mark = found.current[name]
      const spot = spots[name]
      if (!mark) continue
      mark.box.hidden = !spot
      if (!spot) continue
      const x = spot.x * width
      mark.box.style.translate = `${x.toFixed(1)}px ${(spot.y * height).toFixed(1)}px`
      // The name stays in the picture, even if the thing itself leaves it.
      const inside = Math.min(Math.max(x, HALF_LABEL), width - HALF_LABEL)
      mark.box.style.setProperty("--shift", `${(inside - x).toFixed(1)}px`)
      mark.box.style.setProperty(
        "--r",
        `${Math.max(12, spot.radius * height).toFixed(1)}px`
      )
      const meters = String(Math.round(metersTo(name, spot, aspect)))
      if (mark.range && mark.range.textContent !== meters)
        mark.range.textContent = meters
    }
  }, [])
  useSight(follow)
  const isLow = state.relay < 40
  return (
    <div ref={layer} className="absolute inset-0 overflow-hidden">
      <div data-mark="relay" hidden className="absolute top-0 left-0 size-0">
        <Plate
          glass
          cut="top"
          size={7}
          className="absolute bottom-[calc(var(--r)*2.1)] left-1/2 flex translate-x-[calc(var(--shift,0px)-50%)] items-center gap-1.5 py-0.5 pr-3 pl-1.5 whitespace-nowrap"
        >
          <RelayIcon
            className={cn(
              "size-3.5",
              isLow ? "text-destructive" : "text-primary-text"
            )}
          />
          <span className="text-[0.6875rem] font-semibold tracking-wide uppercase">
            Relay
          </span>
          <span
            className={cn(
              DIGITS,
              "text-[0.6875rem]",
              isLow && "text-destructive"
            )}
          >
            {state.relay}%
          </span>
          <span
            className={cn(DIGITS, "text-[0.6875rem] text-muted-foreground")}
          >
            <span data-range />
            <span className="ml-px text-[0.5625rem]">M</span>
          </span>
        </Plate>
        <span className="absolute bottom-[calc(var(--r)*2.1-0.5rem)] left-0 h-2 w-px bg-foreground" />
      </div>
      {DRONES.map((name) => (
        <FoeMark
          key={name}
          name={name}
          foe={state.foes[name]}
          stamp={state.stamp}
        />
      ))}
      {state.marks.map((mark) => (
        <Hit key={mark.id} mark={mark} />
      ))}
    </div>
  )
}
