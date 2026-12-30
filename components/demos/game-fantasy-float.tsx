"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import { Gem, SKIN } from "./game-fantasy-parts"
import { clock, game, useWorld } from "./game-fantasy-play"
import { SCHOOLS, type Hit } from "./game-fantasy-rules"

type Size = { width: number; height: number }

const LOOKS: Record<Hit["kind"], { sign: string; className: string }> = {
  hit: { sign: "", className: "text-sm" },
  crit: { sign: "", className: "px-2 text-lg font-semibold" },
  hurt: { sign: "-", className: "text-base text-destructive" },
  warded: { sign: "", className: "text-sm text-success-text" },
  heal: { sign: "+", className: "text-sm text-success-text" },
  mana: { sign: "+", className: "text-sm text-info-text" },
}

/** Where the mage is hit: just above her flasks and spells. */
const HERO = { x: 0.5, y: 0.74 }

/** A number on a small plate that rises from where the blow landed. */
function Float({ hit, size }: { hit: Hit; size: React.RefObject<Size> }) {
  const ref = useRef<HTMLSpanElement>(null)
  const { id, at, where, kind } = hit
  useEffect(() => {
    const element = ref.current!
    const spots: Partial<Record<string, { x: number; y: number }>> = game.spots(
      size.current
    )
    const spot = where === "hero" ? HERO : spots[where]
    // Each one starts a little beside the last, so they don't cover each other.
    const aside = ((id * 37) % 60) - 30
    element.style.left = `calc(${(spot?.x ?? 0.5) * 100}% + ${aside}px)`
    element.style.top = `${(spot?.y ?? 0.4) * 100}%`
    if (clock.calm) {
      element.style.opacity = "1"
      return
    }
    const rise = kind === "crit" ? 72 : 52
    const motion = element.animate(
      [
        {
          opacity: 0,
          translate: "-50% 0",
          scale: kind === "crit" ? 1.5 : 1.15,
        },
        { opacity: 1, translate: "-50% -14px", scale: 1, offset: 0.14 },
        { opacity: 1, translate: `-50% -${rise * 0.8}px`, offset: 0.75 },
        { opacity: 0, translate: `-50% -${rise}px` },
      ],
      {
        duration: 1100,
        delay: Math.max(0, at - clock.now) * 1000,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
        fill: "both",
      }
    )
    return () => motion.cancel()
  }, [id, at, where, kind, size])
  const { sign, className } = LOOKS[kind]
  return (
    <span
      ref={ref}
      className={cn(
        "absolute flex -translate-x-1/2 items-center gap-1 rounded-sm border border-(--metal) bg-card px-1.5 py-0.5 font-mono leading-none font-medium text-card-foreground tabular-nums opacity-0",
        className
      )}
    >
      {hit.school && (kind === "hit" || kind === "crit") && (
        <Gem tone={SCHOOLS[hit.school].tone} cut={SCHOOLS[hit.school].cut} />
      )}
      {kind === "warded" ? `${hit.amount} warded` : `${sign}${hit.amount}`}
    </span>
  )
}

/** Every blow of the last moments as a number that flies. */
export function Floats() {
  const hits = useWorld((world) => world.fight.hits)
  const layer = useRef<HTMLDivElement>(null)
  const size = useRef<Size>({ width: 16, height: 10 })
  useEffect(() => {
    const sized = new ResizeObserver(([{ contentRect }]) => {
      size.current = contentRect
    })
    sized.observe(layer.current!)
    return () => sized.disconnect()
  }, [])
  return (
    <div
      ref={layer}
      aria-hidden
      className={cn(
        SKIN,
        "pointer-events-none absolute inset-0 overflow-hidden"
      )}
    >
      {hits.map((hit) => (
        <Float key={hit.id} hit={hit} size={size} />
      ))}
    </div>
  )
}
