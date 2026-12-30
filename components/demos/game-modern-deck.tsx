"use client"

import { cn } from "@/lib/utils"

import { ABILITIES, numbersOf, type Ability } from "./game-modern-data"
import { useMotion } from "./game-modern-frame"
import { AbilityIcon } from "./game-modern-icons"
import {
  Caption,
  DIGITS,
  Key,
  Plate,
  Segments,
  plateOf,
} from "./game-modern-parts"
import { cast, overload, swap } from "./game-modern-play"
import { HEALTH, SHIELD, type State } from "./game-modern-state"
import { Sweep } from "./game-modern-sweep"

/** Shield, health and the relay, at the lower left. */
export function Vitals({ state }: { state: State }) {
  const { shield, health } = state.you
  const isLow = health < 35
  return (
    <Plate
      glass
      cut="top"
      size={14}
      className="w-56 py-2 pr-4 pl-3 @max-2xl/stage:w-40 @max-2xl/stage:pr-3"
    >
      <div className="flex items-end justify-between">
        <Caption>Shield</Caption>
        <span
          className={cn(DIGITS, "text-xs leading-none text-muted-foreground")}
        >
          {shield}
        </span>
      </div>
      <Segments
        label="Shield"
        value={shield}
        most={SHIELD}
        count={5}
        fill="highlight"
        className="mt-1 h-1.5"
      />
      <div className="mt-2 flex items-end justify-between">
        <Caption className={cn(isLow && "text-destructive")}>Health</Caption>
        <span
          className={cn(
            DIGITS,
            "text-2xl leading-none",
            isLow && "text-destructive"
          )}
        >
          {Math.max(0, health)}
        </span>
      </div>
      <Segments
        label="Health"
        value={health}
        most={HEALTH}
        count={8}
        fill={isLow ? "destructive" : "primary"}
        className="mt-1 h-2.5"
      />
    </Plate>
  )
}

const POP = [{ scale: 1 }, { scale: 1.14, offset: 0.4 }, { scale: 1 }]

/** One of Q, E and F: its icon, its key, its charges, and a shade that runs off while it recharges. */
function AbilityButton({ name, state }: { name: Ability; state: State }) {
  const { key, label, hint, charges: most, seconds } = ABILITIES[name]
  const { charges, readyAt } = state.abilities[name]
  const pop = useMotion<HTMLButtonElement>(POP, { ms: 240, on: charges })
  return (
    <button
      ref={pop}
      type="button"
      aria-label={`${label}: ${hint}. ${charges} of ${most} ready.`}
      aria-disabled={!charges}
      onClick={() => cast(name)}
      style={{ clipPath: plateOf("top", 10) }}
      className={cn(
        "pointer-events-auto relative grid size-12 press place-items-center outline-none focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring @max-2xl/stage:size-11",
        charges
          ? "bg-secondary text-secondary-foreground hover:bg-secondary-hover active:bg-secondary-active"
          : "bg-muted text-muted-foreground"
      )}
    >
      <AbilityIcon name={name} className="size-6" />
      {readyAt > 0 && (
        <Sweep
          stamp={state.stamp}
          until={readyAt}
          seconds={seconds}
          drains
          upright
          className="absolute inset-0 bg-background/60"
        />
      )}
      <Key className="absolute bottom-0.5 left-0.5">{key}</Key>
      <span className="absolute top-1 left-1 flex gap-0.5">
        {Array.from({ length: most }, (_, index) => (
          <span
            key={index}
            className={cn(
              "size-1 rotate-45",
              index < charges ? "bg-current" : "bg-current opacity-25"
            )}
          />
        ))}
      </span>
    </button>
  )
}

/** The big one on X fills up with every hit. Full, it shines in the main color. */
function NovaButton({ state }: { state: State }) {
  const isReady = state.nova >= 100
  const pop = useMotion<HTMLButtonElement>(POP, { ms: 300, on: isReady })
  return (
    <button
      ref={pop}
      type="button"
      aria-label={`Overload: clears the hall. ${Math.floor(state.nova)} percent charged.`}
      aria-disabled={!isReady}
      onClick={overload}
      style={{ clipPath: plateOf("both", 12) }}
      className={cn(
        "pointer-events-auto relative grid h-12 w-16 press place-items-center overflow-hidden outline-none focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring @max-2xl/stage:h-11 @max-2xl/stage:w-14",
        isReady
          ? "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active"
          : "bg-muted text-muted-foreground"
      )}
    >
      {!isReady && (
        <span
          style={{ scale: `1 ${state.nova / 100}` }}
          className="absolute inset-0 origin-bottom bg-foreground/15 transition-[scale] duration-200 ease-out"
        />
      )}
      <AbilityIcon name="nova" className="relative size-6" />
      <Key className="absolute bottom-0.5 left-2">X</Key>
      <span
        className={cn(DIGITS, "absolute top-0.5 right-2.5 text-[0.625rem]")}
      >
        {Math.floor(state.nova)}
      </span>
    </button>
  )
}

export function Abilities({ state }: { state: State }) {
  return (
    <div className="flex items-end gap-1.5">
      {(Object.keys(ABILITIES) as Ability[]).map((name) => (
        <AbilityButton key={name} name={name} state={state} />
      ))}
      <NovaButton state={state} />
    </div>
  )
}

/** The ammunition at the lower right: the largest number on the glass. */
export function Weapon({ state }: { state: State }) {
  const { magazine, reload } = numbersOf(state.loadout)
  const { ammo, reloadUntil } = state.gun
  const isLow = ammo <= magazine / 4
  return (
    <Plate glass cut="top" size={14} className="py-1.5 pr-3 pl-4">
      <div className="flex items-end gap-2">
        <div>
          <Caption className={cn(isLow && !reloadUntil && "text-destructive")}>
            {reloadUntil ? "Reloading" : isLow ? "Low" : "R7 Rail"}
          </Caption>
          <p
            className={cn(
              DIGITS,
              "text-5xl leading-[0.9] @max-2xl/stage:text-4xl",
              isLow && "text-destructive"
            )}
          >
            {String(ammo).padStart(2, "0")}
          </p>
        </div>
        <div className="flex flex-col items-start gap-1 pb-0.5">
          <span
            className={cn(DIGITS, "text-sm leading-none text-muted-foreground")}
          >
            /{magazine}
          </span>
          <button
            type="button"
            onClick={swap}
            aria-disabled={Boolean(reloadUntil) || ammo === magazine}
            className="pointer-events-auto flex press items-center gap-1 rounded-xs text-[0.625rem] font-semibold tracking-wide uppercase outline-none hover:text-primary-text focus-visible:ring-2 focus-visible:ring-ring aria-disabled:text-muted-foreground"
          >
            <Key>R</Key>
            Reload
          </button>
        </div>
      </div>
      <div className="mt-1.5 h-1 bg-foreground/15">
        {reloadUntil ? (
          <Sweep
            stamp={state.stamp}
            until={reloadUntil}
            seconds={reload}
            className="h-full bg-highlight"
          />
        ) : (
          <span
            style={{ scale: `${ammo / magazine} 1` }}
            className={cn(
              "block h-full origin-left transition-[scale] duration-100",
              isLow ? "bg-destructive" : "bg-foreground"
            )}
          />
        )}
      </div>
    </Plate>
  )
}
