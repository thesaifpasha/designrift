"use client"

import { DEMOS } from "@/components/demos"
import { cn } from "@/lib/utils"

import { WhenNear } from "./when-near"

const TILES: { id: string; className: string; mode?: "light" | "dark" }[] = [
  { id: "agent", className: "h-[48rem] lg:col-span-12" },
  { id: "kanban", className: "h-[34rem] lg:col-span-12", mode: "dark" },
  { id: "planner", className: "h-[44rem] lg:col-span-12", mode: "light" },
]

/** Working app screens. Some keep one mode, so both show at the same time. */
export function Interfaces() {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {TILES.map(({ id, className, mode }) => {
        const demo = DEMOS.find((entry) => entry.id === id)
        if (!demo) return null
        return (
          <section
            key={id}
            aria-label={demo.label}
            data-mode={mode}
            className={cn("overflow-hidden rounded-xl border", className)}
          >
            <WhenNear className="size-full">
              <demo.Component />
            </WhenNear>
          </section>
        )
      })}
    </div>
  )
}
