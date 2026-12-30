"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { DRONES } from "@/components/graphics/scenes/hangar/flight"
import { cn } from "@/lib/utils"

import { useMotion, useSight, type Sight } from "./game-modern-frame"
import { Caption, DIGITS, Plate } from "./game-modern-parts"
import { now, watchAim } from "./game-modern-play"
import { HOLD, type State } from "./game-modern-state"
import { Sweep } from "./game-modern-sweep"

/** Pixels per degree on the tape, and the degrees the picture spans. */
const STEP = 4
const SPAN = 80
const DEGREES = Array.from({ length: 37 }, (_, index) => (index - 18) * 5)

/** A strip of bearings that slides with the eyes. The gate lies at 000, drones show as marks on it. */
function Bearings() {
  const tape = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLSpanElement>(null)
  const pips = useRef<(HTMLSpanElement | null)[]>([])
  useEffect(
    () =>
      watchAim((aim, glides) => {
        const degrees = (aim.x - 0.5) * SPAN
        if (!tape.current || !heading.current) return
        tape.current.style.transitionDuration = glides ? "300ms" : "0ms"
        tape.current.style.translate = `${-degrees * STEP}px`
        heading.current.textContent = String(
          Math.round(degrees + 360) % 360
        ).padStart(3, "0")
      }),
    []
  )
  const follow = useCallback(({ spots }: Sight) => {
    DRONES.forEach((name, index) => {
      const pip = pips.current[index]
      const spot = spots[name]
      if (!pip) return
      pip.hidden = !spot
      if (spot)
        pip.style.translate = `${((spot.x - 0.5) * SPAN * STEP).toFixed(1)}px`
    })
  }, [])
  useSight(follow)
  return (
    <Plate
      glass
      cut="both"
      size={9}
      className="relative h-9 min-w-0 flex-1 overflow-hidden"
    >
      <div
        ref={tape}
        className="absolute top-0 left-1/2 h-full transition-[translate] ease-out motion-reduce:transition-none"
      >
        {DEGREES.map((degrees) => (
          <span
            key={degrees}
            style={{ left: degrees * STEP }}
            className={cn(
              "absolute bottom-0 w-px bg-foreground",
              degrees % 15 ? "h-1.5 opacity-50" : "h-2.5"
            )}
          >
            {degrees % 15 === 0 && (
              <span
                className={cn(
                  DIGITS,
                  "absolute bottom-3 left-0 -translate-x-1/2 text-[0.625rem] text-muted-foreground"
                )}
              >
                {degrees ? String((degrees + 360) % 360).padStart(3, "0") : "N"}
              </span>
            )}
          </span>
        ))}
        {DRONES.map((name, index) => (
          <span
            key={name}
            ref={(element) => {
              pips.current[index] = element
            }}
            hidden
            className="absolute top-0 left-0 -ml-1 size-2 rotate-45 bg-destructive"
          />
        ))}
      </div>
      <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-primary" />
      <span
        ref={heading}
        className={cn(
          DIGITS,
          "absolute top-0 left-1/2 -translate-x-1/2 bg-primary px-1 text-[0.625rem] leading-tight text-primary-foreground"
        )}
      />
    </Plate>
  )
}

/** Minutes and seconds until something, counted by the clock of the game. */
function Countdown({ until }: { until: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const show = () => {
      const left = Math.max(0, Math.ceil(until - now()))
      const text = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`
      if (ref.current && ref.current.textContent !== text)
        ref.current.textContent = text
    }
    show()
    const timer = setInterval(show, 250)
    return () => clearInterval(timer)
  }, [until])
  return <span ref={ref} />
}

const APPEAR = [
  { opacity: 0, translate: "0 -0.5rem" },
  { opacity: 1, translate: "0 0", offset: 0.1 },
  { opacity: 1, translate: "0 0", offset: 0.85 },
  { opacity: 0, translate: "0 0" },
]

/** A short announcement below the strip. It leaves by itself. */
function Notice({
  notice,
  stamp,
}: {
  notice: NonNullable<State["notice"]>
  stamp: number
}) {
  // The length is fixed when it appears, however often the game changes meanwhile.
  const [ms] = useState(() => (notice.until - stamp) * 1000)
  const ref = useMotion<HTMLDivElement>(APPEAR, {
    ms,
    on: notice.id,
    fill: "forwards",
    ease: "linear",
  })
  if (ms <= 0) return null
  return (
    <div
      ref={ref}
      role="status"
      className="mx-auto mt-3 w-fit opacity-0 @max-2xl/stage:mt-16"
    >
      <Plate glass cut="both" size={12} className="px-7 py-2 text-center">
        <p className="headline text-xl leading-tight tracking-wide uppercase @2xl/stage:text-2xl">
          {notice.title}
        </p>
        <Caption className="mt-0.5">{notice.text}</Caption>
      </Plate>
    </div>
  )
}

/** The top of the glass: wave, bearings and the time that is left. */
export function Top({ state }: { state: State }) {
  const isHolding = state.phase === "hold"
  return (
    <div className="absolute inset-x-0 top-0 origin-top px-2 pt-2 @2xl/stage:pt-3 @7xl/stage:scale-115">
      <div className="mx-auto flex max-w-[min(34rem,58cqw)] items-stretch gap-1.5 @max-2xl/stage:max-w-none">
        <Plate
          glass
          cut="bottom"
          size={9}
          className="flex shrink-0 items-center gap-2 py-1 pr-3 pl-4"
        >
          <Caption>Wave</Caption>
          <span className={cn(DIGITS, "text-lg leading-none")}>
            {String(state.wave).padStart(2, "0")}
          </span>
        </Plate>
        <Bearings />
        <Plate
          glass
          cut="top"
          size={9}
          className="relative flex shrink-0 items-center gap-2 py-1 pr-4 pl-3"
        >
          <Caption className="@max-md/stage:hidden">
            {isHolding ? "Gate closes" : "Next wave"}
          </Caption>
          <span
            className={cn(
              DIGITS,
              "text-lg leading-none",
              state.isWarned && isHolding && "text-destructive"
            )}
          >
            <Countdown until={state.endsAt} />
          </span>
          {isHolding && (
            <Sweep
              stamp={state.stamp}
              until={state.endsAt}
              seconds={HOLD}
              drains
              className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
            />
          )}
        </Plate>
      </div>
      {state.notice && (
        <Notice
          key={state.notice.id}
          notice={state.notice}
          stamp={state.stamp}
        />
      )}
    </div>
  )
}
