"use client"

import { use } from "react"

import { cn } from "@/lib/utils"

import { SCALE, XrayContext } from "./scale-parts"

/** How tall a bar stands by its distance to the active one. */
const HEIGHTS = [1, 0.85, 0.8]
const RESTING = 0.78

/** The 12 steps as one group: arrow keys walk through it, like radio buttons. */
export function Bars() {
  const { steps } = use(XrayContext)
  const active = steps.length > 0

  function walk(event: React.KeyboardEvent<HTMLDivElement>) {
    const bars = [...event.currentTarget.querySelectorAll("button")]
    const at = bars.indexOf(event.target as HTMLButtonElement)
    const to = {
      ArrowRight: at + 1,
      ArrowUp: at + 1,
      ArrowLeft: at - 1,
      ArrowDown: at - 1,
      Home: 0,
      End: -1,
    }[event.key]
    if (to === undefined) return
    event.preventDefault()
    bars.at(to % bars.length)?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label="The 12 steps of the primary color"
      onKeyDown={walk}
      className="relative mb-7 flex h-(--bar) touch-pan-y pl-(--lean) select-none"
    >
      {SCALE.map(({ step, job, fill }) => {
        const chosen = steps.includes(step)
        const distance = Math.min(...steps.map((s) => Math.abs(s - step)))
        const height = active ? (HEIGHTS[distance] ?? RESTING) : RESTING
        return (
          <button
            key={step}
            type="button"
            role="radio"
            aria-checked={chosen}
            aria-label={`Step ${step}, ${job}`}
            tabIndex={step === (steps[0] ?? 1) ? 0 : -1}
            data-step={step}
            className="group relative h-full flex-1 origin-bottom skew-x-[40deg] outline-none"
          >
            <span
              style={{ transform: `scaleY(${height})` }}
              className={cn(
                "absolute inset-x-[2.25px] inset-y-0 origin-bottom border border-foreground/10 outline-ring ease-out group-focus-visible:outline-2 group-focus-visible:outline-offset-2 motion-safe:transition-[transform,opacity] motion-safe:duration-250 lg:inset-x-[5.5px]",
                fill,
                active && !chosen && "opacity-45"
              )}
            />
            <span
              className={cn(
                "absolute inset-x-0 top-full origin-top -skew-x-[40deg] pt-2 text-center text-xs tabular-nums sm:text-sm",
                chosen
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {step}
            </span>
          </button>
        )
      })}
    </div>
  )
}
