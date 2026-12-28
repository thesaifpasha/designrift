"use client"

import { useEffect, useRef } from "react"

import { ThemeMark } from "@/components/theme-mark"
import { cn } from "@/lib/utils"

import type { Scene } from "./agent-stage-live"

/** The sentences: a list on wide screens, a row to swipe on small ones. */
export function StagePicker({
  scenes,
  active,
  rest,
  onPick,
}: {
  scenes: Scene[]
  active?: number
  /** Milliseconds until the next sentence starts by itself, if it does. */
  rest?: number
  onPick: (scene: number) => void
}) {
  const list = useRef<HTMLUListElement>(null)

  // Brings the current sentence into view without moving the page.
  useEffect(() => {
    const chip = active !== undefined && list.current?.children[active]
    if (!list.current || !(chip instanceof HTMLElement)) return
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    list.current.scrollTo({
      left: chip.offsetLeft - 16,
      behavior: calm ? "auto" : "smooth",
    })
  }, [active])

  return (
    <div className="min-w-0">
      <h3 id="wish" className="font-semibold tracking-tight">
        Make it feel like
      </h3>
      <ul
        ref={list}
        aria-labelledby="wish"
        className="relative -mx-4 mt-2 no-scrollbar flex gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:grid lg:gap-0.5 lg:overflow-visible lg:p-0"
      >
        {scenes.map(({ sentence, wish, look }, i) => (
          <li key={sentence} className="shrink-0">
            <button
              type="button"
              aria-pressed={i === active}
              onClick={() => onPick(i)}
              className={cn(
                "relative flex h-10 w-full press items-center justify-between gap-3 overflow-hidden rounded-md border pr-2 pl-3 text-left text-sm whitespace-nowrap outline-none [--press:0.985] hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-accent-active lg:h-8.5 lg:border-transparent",
                i === active && "bg-accent font-medium text-accent-foreground"
              )}
            >
              {wish}
              <ThemeMark colors={look.stripes} className="size-5 shrink-0" />
              {i === active && rest && <Countdown duration={rest} />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A line that fills up until the next sentence starts. */
function Countdown({ duration }: { duration: number }) {
  const line = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    line.current?.animate(
      { transform: ["scaleX(0)", "scaleX(1)"] },
      { duration, fill: "forwards" }
    )
  }, [duration])
  return (
    <span
      ref={line}
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-primary"
    />
  )
}
