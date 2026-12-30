"use client"

import { cn } from "@/lib/utils"

import { DeedButton, POP } from "./game-fantasy-deed"
import type { World } from "./game-fantasy-deeds"
import { Icon } from "./game-fantasy-icons"
import { Caption } from "./game-fantasy-parts"
import { press, useWorld } from "./game-fantasy-play"
import { FLASKS, GREAT, SCHOOLS, SPELLS } from "./game-fantasy-rules"
import { SignMark } from "./game-fantasy-signs"
import { useBeat } from "./game-fantasy-time"
import { useReducedMotion } from "./use-reduced-motion"

/** The great spell, with a ring around it that fills as the others are cast. */
function Great({ world }: { world: World }) {
  const { charge } = world.fight
  const isFull = charge >= 100
  const ref = useBeat<HTMLDivElement>(isFull, POP, 320)
  return (
    <div ref={ref} className="relative shrink-0">
      <svg
        aria-hidden
        viewBox="0 0 64 64"
        className="pointer-events-none absolute -inset-1.5 -rotate-90"
      >
        <circle
          cx="32"
          cy="32"
          r="30.5"
          fill="none"
          strokeWidth="2.5"
          className="stroke-(--metal-lo)/60"
        />
        <circle
          cx="32"
          cy="32"
          r="30.5"
          fill="none"
          pathLength="100"
          strokeDasharray="100 100"
          strokeDashoffset={100 - charge}
          strokeWidth="2.5"
          strokeLinecap="round"
          className={cn(
            "transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none",
            isFull ? "stroke-highlight" : "stroke-(--metal-hi)"
          )}
        />
      </svg>
      <DeedButton
        deed="great"
        world={world}
        name={GREAT.name}
        hotkey={GREAT.key}
        tone="highlight"
        large
        lines={[
          isFull ? "Ready." : `${Math.floor(charge)} of 100. Spells fill it.`,
          `Stuns him for ${GREAT.stun} seconds.`,
        ]}
      >
        <Icon name="wheel" />
      </DeedButton>
    </div>
  )
}

/** Five signs, two flasks and the Wheel of Heaven. */
export function SpellBar({ className }: { className?: string }) {
  const world = useWorld((world) => world)
  const { fight } = world
  return (
    <div
      role="toolbar"
      aria-label="Spells"
      className={cn(
        "relative isolate flex items-end gap-1 px-1 @2xl/stage:gap-2.5 @2xl/stage:px-3",
        className
      )}
    >
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-1 -z-10 h-1/2 rounded-full border border-(--metal) bg-card/85 shadow-[inset_0_1px_0_var(--metal-hi)]"
      />
      {SPELLS.map((spell) => (
        <DeedButton
          key={spell.id}
          deed={spell.id}
          world={world}
          name={spell.name}
          hotkey={spell.key}
          tone={SCHOOLS[spell.school].tone}
          lines={[
            `${SCHOOLS[spell.school].name}, ${spell.mana} mana`,
            spell.rest > 0 && `Rests ${spell.rest} seconds`,
            spell.text,
          ]}
        >
          <SignMark sign={spell.sign} />
        </DeedButton>
      ))}
      <span aria-hidden className="h-8 w-px self-center bg-(--metal)/60" />
      {(["health", "mana"] as const).map((flask) => (
        <DeedButton
          key={flask}
          deed={flask}
          world={world}
          name={FLASKS[flask].name}
          hotkey={FLASKS[flask].key}
          tone={flask === "health" ? "destructive" : "info"}
          count={fight.flasks[flask]}
          lines={[
            `Gives ${FLASKS[flask].gives} ${flask}`,
            `Rests ${FLASKS[flask].rest} seconds`,
          ]}
        >
          <Icon name="flask" />
        </DeedButton>
      ))}
      <span aria-hidden className="h-8 w-px self-center bg-(--metal)/60" />
      <Great world={world} />
    </div>
  )
}

/** Says who plays and how to take over. Gone once somebody does. */
export function Pilot() {
  const pilot = useWorld((world) => world.fight.pilot)
  const reduced = useReducedMotion()
  if (pilot === "you") return null
  return (
    <Caption className="rounded-sm border border-(--metal)/60 bg-card/90 px-2 py-1 text-card-foreground">
      {reduced
        ? "He waits. Cast a spell to begin."
        : "The stars play. Cast a spell to take over."}
    </Caption>
  )
}

export const KEYS: Record<string, () => void> = {
  ...Object.fromEntries(SPELLS.map(({ id, key }) => [key, () => press(id)])),
  [GREAT.key]: () => press("great"),
  [FLASKS.health.key]: () => press("health"),
  [FLASKS.mana.key]: () => press("mana"),
}
