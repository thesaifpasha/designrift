"use client"

import { useCallback, useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import { useMotion } from "./game-modern-frame"
import { sighted, watchAim } from "./game-modern-play"
import { ReticleMark, useReticle } from "./game-modern-reticle"
import type { State } from "./game-modern-state"

const KICK = [{ scale: 1 }, { scale: 1.5, offset: 0.25 }, { scale: 1 }]
const BLINK = [{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }]
const FLASH = [{ opacity: 0.9 }, { opacity: 0 }]

/** Four short strokes around the middle: the shot went home. */
function HitMark({ id, isCritical }: { id: number; isCritical: boolean }) {
  const ref = useMotion<SVGSVGElement>(BLINK, {
    ms: isCritical ? 380 : 240,
    on: id,
  })
  return (
    <svg
      ref={ref}
      viewBox="-20 -20 40 40"
      aria-hidden
      className={cn(
        "absolute top-1/2 left-1/2 -translate-1/2 opacity-0",
        isCritical ? "size-14 text-highlight" : "size-11 text-foreground"
      )}
    >
      {[45, 135, 225, 315].map((turn) => (
        <g key={turn} transform={`rotate(${turn})`}>
          <rect
            x={-2.2}
            y={-19}
            width={4.4}
            height={9.5}
            className="fill-background opacity-70"
          />
          <rect
            x={-1.2}
            y={-18}
            width={2.4}
            height={7.5}
            className="fill-current"
          />
        </g>
      ))}
    </svg>
  )
}

/** An arc around the middle that points to whoever just hit us, and a red rim on the glass. */
function Danger({ id, from }: NonNullable<State["danger"]>) {
  const turn = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element) return
      const { spots, aspect } = sighted()
      const spot = spots[from]
      const angle = spot
        ? Math.atan2(spot.y - 0.5, (spot.x - 0.5) * aspect)
        : -Math.PI / 2
      element.style.rotate = `${angle + Math.PI / 2}rad`
    },
    [from]
  )
  const arc = useMotion<HTMLDivElement>(BLINK, { ms: 1300, on: id })
  const rim = useMotion<HTMLDivElement>(FLASH, { ms: 700, on: id })
  return (
    <>
      <div
        ref={rim}
        className="absolute inset-0 opacity-0 shadow-[inset_0_0_7rem_0.5rem_var(--destructive)]"
      />
      <div ref={arc} className="absolute inset-0 opacity-0">
        <div
          ref={turn}
          className="absolute top-1/2 left-1/2 size-[min(46cqh,46cqw)] -translate-1/2"
        >
          <svg
            viewBox="-50 -50 100 100"
            aria-hidden
            className="size-full overflow-visible"
          >
            <path
              d="M-26 -42 A 50 50 0 0 1 26 -42"
              fill="none"
              strokeWidth="5"
              className="stroke-background opacity-60"
            />
            <path
              d="M-25 -42.5 A 50 50 0 0 1 25 -42.5"
              fill="none"
              strokeWidth="2.5"
              className="stroke-destructive"
            />
            <path
              d="M0 -49 L4.500 -55 H-4.500 Z"
              className="fill-destructive"
            />
          </svg>
        </div>
      </div>
    </>
  )
}

/** The crosshair, which follows the pointer or the cannon that plays by itself. */
export function Sights({ state }: { state: State }) {
  const [reticle] = useReticle()
  const spot = useRef<HTMLDivElement>(null)
  useEffect(
    () =>
      watchAim((aim, glides) => {
        const element = spot.current
        if (!element) return
        element.style.transitionDuration = glides ? "300ms" : "0ms"
        element.style.translate = `${(aim.x - 0.5) * 100}% ${(aim.y - 0.5) * 100}%`
      }),
    []
  )
  const kick = useMotion<HTMLDivElement>(KICK, { ms: 170, on: state.gun.shots })
  const last = state.marks.findLast(({ isOurs }) => isOurs)
  return (
    <div className="[container-type:size] absolute inset-0 overflow-hidden">
      {state.danger && <Danger key={state.danger.id} {...state.danger} />}
      <div
        ref={spot}
        className="absolute inset-0 transition-[translate] ease-out motion-reduce:transition-none"
      >
        <div ref={kick} className="absolute top-1/2 left-1/2 -translate-1/2">
          <ReticleMark reticle={reticle} />
        </div>
        {last && <HitMark id={last.id} isCritical={last.isCritical} />}
      </div>
    </div>
  )
}
