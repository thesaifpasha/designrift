"use client"

import { useEffect, useState } from "react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { count, shortDate } from "./format"
import { LOOP, Tile } from "./showcase-tiles"

/** A lamp you can switch on and dim. It shines in the second color. */
export function LampTile() {
  const [on, setOn] = useState(true)
  const [level, setLevel] = useState(80)
  const light = on ? 0.25 + (level / 100) * 0.75 : 0
  return (
    <Tile className="flex flex-col bg-secondary text-secondary-foreground">
      <button
        type="button"
        aria-pressed={on}
        aria-label="Paper globe lamp"
        onClick={() => setOn(!on)}
        className="relative -mt-4 min-h-36 flex-1 press rounded-lg outline-none [--press:0.985] focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <svg
          viewBox="0 0 160 130"
          aria-hidden
          className="absolute inset-0 size-full"
          preserveAspectRatio="xMidYMin meet"
        >
          <path d="M80 0V34" className="stroke-current" strokeWidth="1.5" />
          <circle
            cx="80"
            cy="78"
            r="50"
            className="fill-highlight transition-opacity duration-200"
            opacity={light * 0.22}
          />
          <circle cx="80" cy="78" r="38" className="fill-card" />
          <circle
            cx="80"
            cy="78"
            r="38"
            className="fill-highlight transition-opacity duration-200"
            opacity={light}
          />
          <g
            fill="none"
            strokeWidth="1"
            className={on ? "stroke-highlight-foreground" : "stroke-current"}
            opacity="0.35"
          >
            <circle cx="80" cy="78" r="38" />
            <path d="M52 52Q80 60 108 52M43 69Q80 79 117 69M43 87Q80 97 117 87M52 104Q80 112 108 104" />
          </g>
          <path d="M70 39h20v-4H70z" className="fill-current" />
        </svg>
      </button>
      <div className="mt-1 flex justify-between gap-2 font-medium">
        <h3>Paper globe lamp</h3>
        <span className="tabular-nums">{on ? `${level}%` : "Off"}</span>
      </div>
      <Slider
        aria-label="Brightness"
        min={5}
        value={[level]}
        onValueChange={(value) => {
          setLevel([value].flat()[0])
          setOn(true)
        }}
        className="mt-3 [&_[data-slot=slider-thumb]]:bg-background"
      />
    </Tile>
  )
}

const WEEKS = data.revenue.slice(-84)
const COUNTS = WEEKS.map((day) => day.orders)
const LOW = Math.min(...COUNTS)
const HIGH = Math.max(...COUNTS)
const TOTAL = COUNTS.reduce((sum, orders) => sum + orders, 0)
const SHADES = [
  "bg-primary-4",
  "bg-primary-6",
  "bg-primary-8",
  "bg-primary-9",
  "bg-primary-11",
]

/** Twelve weeks of orders. Point at a day to read it. */
export function HeatTile() {
  const [active, setActive] = useState<number | null>(null)
  const day = active === null ? null : WEEKS[active]
  return (
    <Tile className="flex flex-col">
      <h3 className="flex justify-between font-semibold tabular-nums">
        {day ? shortDate(day.date) : "Orders, 12 weeks"}
        <span>{count(day ? day.orders : TOTAL)}</span>
      </h3>
      <div
        role="img"
        aria-label="Orders per day for twelve weeks, busiest on Sundays"
        onPointerLeave={() => setActive(null)}
        className="-mx-0.5 mt-2.5 grid flex-1 grid-flow-col grid-rows-7"
      >
        {WEEKS.map(({ date, orders }, index) => (
          <span
            key={date}
            onPointerEnter={() => setActive(index)}
            className="min-h-3.5 p-px"
          >
            <span
              className={cn(
                "block h-full rounded-[min(var(--radius-sm),0.25rem)]",
                SHADES[
                  Math.min(4, Math.floor(((orders - LOW) / (HIGH - LOW)) * 5))
                ],
                index === active && "ring-2 ring-foreground"
              )}
            />
          </span>
        ))}
      </div>
    </Tile>
  )
}

type Line = { id: number; own: boolean; text: string }
const ANSWERS: Record<string, string> = {
  "Which day?": "Friday, before noon.",
  "Can I pick it up?": "Sure, we are open until six.",
}

/** Pick a reply and Fernhill answers. Old lines leave through the top. */
export function ChatTile({ still }: { still?: boolean }) {
  const [lines, setLines] = useState<Line[]>([
    { id: 0, own: true, text: "Can my lamp arrive before Saturday?" },
    { id: 1, own: false, text: "Yes. It leaves today and lands on Friday." },
  ])
  const last = lines[lines.length - 1]
  const typing = last.own

  useEffect(() => {
    if (!typing || still) return
    const timer = setTimeout(
      () =>
        setLines((now) => [
          ...now.slice(-3),
          { id: last.id + 1, own: false, text: ANSWERS[last.text] },
        ]),
      1100
    )
    return () => clearTimeout(timer)
  }, [typing, last, still])

  return (
    <Tile className="flex flex-col gap-2.5 border-primary-6 bg-primary-3">
      <div
        aria-live="polite"
        className="relative -mt-4 min-h-34 flex-1 overflow-hidden"
      >
        <div className="absolute inset-0 flex flex-col justify-end gap-2">
          {lines.map(({ id, own, text }) => (
            <Bubble
              key={id}
              align={own ? "end" : "start"}
              variant={own ? "default" : "secondary"}
              className={cn(
                "max-w-[90%] shrink-0",
                id > 1 &&
                  "transition-[opacity,translate] duration-250 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0"
              )}
            >
              <BubbleContent className={own ? undefined : "border-border"}>
                {text}
              </BubbleContent>
            </Bubble>
          ))}
          {typing && (
            <Bubble variant="secondary" className="shrink-0">
              <BubbleContent className="flex h-8 items-center gap-1 border-border">
                <span className="sr-only">Fernhill is typing</span>
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className={cn(
                      "size-1.5 rounded-full bg-secondary-foreground motion-safe:animate-pulse",
                      LOOP
                    )}
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </BubbleContent>
            </Bubble>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(ANSWERS).map((text) => (
          <button
            key={text}
            type="button"
            disabled={typing}
            onClick={() =>
              setLines((now) => [
                ...now.slice(-3),
                { id: last.id + 1, own: true, text },
                // Nothing may arrive later on a still board, so answer now.
                ...(still
                  ? [{ id: last.id + 2, own: false, text: ANSWERS[text] }]
                  : []),
              ])
            }
            className="h-7 press rounded-4xl border border-primary-7 px-2.5 text-xs font-medium text-primary-12 outline-none hover:bg-primary-5 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
          >
            {text}
          </button>
        ))}
      </div>
    </Tile>
  )
}
