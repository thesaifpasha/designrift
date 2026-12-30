"use client"

import { cn } from "@/lib/utils"

import { canDo, type World } from "./game-fantasy-deeds"
import { Key, Medallion, Title, type Tone } from "./game-fantasy-parts"
import { press } from "./game-fantasy-play"
import { isOver, type Deed, type Span } from "./game-fantasy-rules"
import { useBeat, useSpan } from "./game-fantasy-time"

/** A wedge that opens clockwise until the spell is ready again. */
const SWEEP = [{ strokeDashoffset: 0 }, { strokeDashoffset: -100 }]
export const POP = [{ scale: 1.16 }, { scale: 1 }]
const NO_PAUSE = { from: 0, until: 0 }

/** A shade over a medal that clears as time passes. */
function Rest({ span, soft }: { span?: Span; soft: boolean }) {
  const ref = useSpan<SVGCircleElement>(span, SWEEP)
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 64"
      className="pointer-events-none absolute inset-0 size-full -rotate-90 motion-reduce:rotate-0"
    >
      <circle
        ref={ref}
        cx="32"
        cy="32"
        r="12.5"
        fill="none"
        pathLength="100"
        strokeDasharray="100 100"
        strokeWidth="25"
        className={soft ? "stroke-card/45" : "stroke-card/80"}
      />
    </svg>
  )
}

/** What a button of the bar says when it is pointed at or has the focus. */
function Hint({
  name,
  lines,
}: {
  name: string
  lines: (string | false | 0)[]
}) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-44 -translate-x-1/2 rounded-md border border-(--metal) bg-popover px-2.5 py-2 text-left text-xs text-popover-foreground group-hover:block group-focus-visible:block"
    >
      <Title as="span" className="block text-sm">
        {name}
      </Title>
      {lines.filter(Boolean).map((line) => (
        <span key={String(line)} className="mt-0.5 block text-muted-foreground">
          {line}
        </span>
      ))}
    </span>
  )
}

/** One thing to do: a medal with its key, the shade of its rest and its hint. */
export function DeedButton({
  deed,
  world,
  name,
  hotkey,
  tone,
  lines,
  count,
  large = false,
  children,
}: {
  deed: Deed
  world: World
  name: string
  hotkey: string
  tone: Tone
  lines: (string | false | 0)[]
  /** How many are left, for flasks. */
  count?: number
  large?: boolean
  children: React.ReactNode
}) {
  const { fight } = world
  const rest = fight.rests[deed]
  // The moment of the last change stands in for the clock, which only effects read.
  const now = fight.counted
  const isResting = !isOver(rest, now)
  const isPausing = !isOver(fight.pause, now)
  const able = canDo(
    { ...world, fight: { ...fight, pause: NO_PAUSE } },
    deed,
    now
  )
  const ref = useBeat<HTMLSpanElement>(isResting, POP)
  return (
    <button
      type="button"
      aria-label={`${name}, key ${hotkey.toUpperCase()}`}
      aria-disabled={!able}
      onClick={() => press(deed)}
      className={cn(
        "group relative grid shrink-0 press place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring",
        large ? "size-12 @2xl/stage:size-[4.5rem]" : "size-9 @2xl/stage:size-14"
      )}
    >
      <span ref={ref} className="relative block size-full">
        <Medallion
          tone={tone}
          dim={!able && !isResting}
          className="size-full transition-[filter] duration-150 group-hover:brightness-115"
        >
          {children}
        </Medallion>
        {(isResting || isPausing) && (
          <Rest span={isResting ? rest : fight.pause} soft={!isResting} />
        )}
      </span>
      <Key className="absolute -bottom-1 left-1/2 -translate-x-1/2 uppercase">
        {hotkey}
      </Key>
      {count !== undefined && (
        <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-primary font-mono text-[0.625rem] leading-none font-medium text-primary-foreground">
          {count}
        </span>
      )}
      <Hint name={name} lines={lines} />
    </button>
  )
}
