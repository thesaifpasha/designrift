"use client"

import { DEMOS } from "@/components/demos"
import { cn } from "@/lib/utils"

import { WhenNear } from "./when-near"

const TILES: { id: string; className: string; mode?: "light" | "dark" }[] = [
  { id: "agent", className: "h-[48rem] lg:col-span-12" },
  { id: "kanban", className: "h-[34rem] lg:col-span-8" },
  { id: "chat", className: "h-[34rem] lg:col-span-4", mode: "dark" },
  { id: "charts", className: "h-[36rem] lg:col-span-4", mode: "light" },
  { id: "orders", className: "h-[36rem] lg:col-span-8" },
  { id: "calendar", className: "h-[40rem] lg:col-span-12", mode: "dark" },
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
