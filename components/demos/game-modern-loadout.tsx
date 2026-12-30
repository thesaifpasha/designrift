"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

import { useGame } from "./game-engine"
import { CannonPrint } from "./game-modern-cannon"
import {
  NUMBERS,
  SLOTS,
  SLOT_NAMES,
  numbersOf,
  type Numbers,
  type Slot,
} from "./game-modern-data"
import { Caption, DIGITS, Gauge, Panel, plateOf } from "./game-modern-parts"
import { game, mount } from "./game-modern-play"

const LABELS: Record<
  keyof Numbers,
  {
    label: string
    unit: string
    most: number
    digits: number
    isLessBetter?: boolean
  }
> = {
  damage: { label: "Damage", unit: "", most: 45, digits: 0 },
  rate: { label: "Rate", unit: "/s", most: 10, digits: 1 },
  magazine: { label: "Magazine", unit: "", most: 40, digits: 0 },
  reload: {
    label: "Reload",
    unit: "s",
    most: 2.4,
    digits: 1,
    isLessBetter: true,
  },
  focus: { label: "Critical zone", unit: "%", most: 0.8, digits: 0 },
}

/** One number of the cannon, as a bar with a mark where it was, and what the change is. */
function Row({
  name,
  now,
  was,
}: {
  name: keyof Numbers
  now: Numbers
  was: Numbers
}) {
  const { label, unit, most, digits, isLessBetter } = LABELS[name]
  const scale = name === "focus" ? 100 : 1
  const change = (now[name] - was[name]) * scale
  const isBetter = change > 0 !== Boolean(isLessBetter)
  return (
    <div className="grid grid-cols-[6.5rem_1fr_3rem_3.25rem] items-center gap-2 py-1">
      <Caption>{label}</Caption>
      <Gauge
        share={now[name] / most}
        was={was[name] / most}
        fill={!change ? "foreground" : isBetter ? "success" : "destructive"}
      />
      <span className={cn(DIGITS, "text-right text-xs")}>
        {(now[name] * scale).toFixed(digits)}
        <span className="text-[0.625rem] font-medium text-muted-foreground">
          {unit}
        </span>
      </span>
      <span
        className={cn(
          DIGITS,
          "text-right text-[0.6875rem]",
          !change
            ? "text-muted-foreground"
            : isBetter
              ? "text-success-text"
              : "text-destructive"
        )}
      >
        {change ? `${change > 0 ? "+" : ""}${change.toFixed(digits)}` : "0"}
      </span>
    </div>
  )
}

/** The cannon and what goes on it. Every part changes how the game above plays. */
export function Loadout() {
  const { loadout } = useGame(game)
  const [before, setBefore] = useState(loadout)
  const choose = (slot: Slot, id: string) => {
    if (loadout[slot] === id) return
    setBefore(loadout)
    mount({ ...loadout, [slot]: id })
  }
  return (
    <Panel
      index={1}
      title="Loadout"
      caption="R7 rail cannon, arm mount"
      className="h-full"
    >
      <div className="grid flex-1 content-between gap-x-8 gap-y-4 p-4 @3xl:grid-cols-[1fr_1.25fr]">
        <div className="mx-auto w-full max-w-4xl @3xl:col-span-2">
          <CannonPrint parts={loadout} />
        </div>
        <div className="min-w-0 self-end">
          {NUMBERS.map((name) => (
            <Row
              key={name}
              name={name}
              now={numbersOf(loadout)}
              was={numbersOf(before)}
            />
          ))}
        </div>
        <div className="grid min-w-0 gap-3 self-end @xl:grid-cols-3">
          {SLOT_NAMES.map((slot) => (
            <fieldset key={slot}>
              <legend className="mb-1.5">
                <Caption>{SLOTS[slot].label}</Caption>
              </legend>
              <div className="grid grid-cols-3 gap-1.5 @xl:grid-cols-1">
                {SLOTS[slot].parts.map((part) => {
                  const isOn = loadout[slot] === part.id
                  return (
                    <button
                      key={part.id}
                      type="button"
                      aria-pressed={isOn}
                      onClick={() => choose(slot, part.id)}
                      style={{ clipPath: plateOf("top", 8) }}
                      className={cn(
                        "flex min-h-12 w-full press flex-col justify-between gap-0.5 px-2.5 py-1.5 text-left outline-none focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring",
                        isOn
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary-hover active:bg-secondary-active"
                      )}
                    >
                      <span className="text-xs leading-tight font-semibold">
                        {part.name}
                      </span>
                      <span className="text-[0.625rem] leading-tight opacity-80">
                        {part.note}
                      </span>
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </div>
    </Panel>
  )
}
