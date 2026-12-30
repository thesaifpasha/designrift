"use client"

import { data } from "@/components/demos/data"
import { count, shortDate } from "@/components/demos/format"
import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

const DAYS = data.revenue.slice(-84)
const ORDERS = DAYS.map((day) => day.orders)
const LOW = Math.min(...ORDERS)
const HIGH = Math.max(...ORDERS)
const TOTAL = ORDERS.reduce((sum, orders) => sum + orders, 0)
const FILLS = [
  "fill-primary-6",
  "fill-primary-7",
  "fill-primary-8",
  "fill-primary-9",
  "fill-highlight",
]

const BARS = DAYS.map(({ date, orders }, index) => {
  const share = (orders - LOW) / (HIGH - LOW)
  return {
    date,
    orders,
    turn: (index / DAYS.length) * 360,
    length: Math.round(22 + share * 74),
    fill: FILLS[Math.min(4, Math.floor(share * 5))],
  }
})

const useActiveDay = createSharedState<number | undefined>(undefined)

/** Twelve weeks of orders around a clock. Point at a day to read it. */
export function Ring({ className }: { className?: string }) {
  const [active, setActive] = useActiveDay()
  const day = active === undefined ? undefined : BARS[active]
  return (
    <div
      role="img"
      aria-label={`${TOTAL} orders in twelve weeks, most of them on Sundays`}
      className={cn("@container relative size-full bg-card", className)}
    >
      <svg
        viewBox="-200 -200 400 400"
        aria-hidden
        onPointerLeave={() => setActive(undefined)}
        className="absolute inset-0 size-full"
      >
        {BARS.map(({ date, turn, length, fill }, index) => (
          <g
            key={date}
            transform={`rotate(${turn})`}
            onPointerEnter={() => setActive(index)}
          >
            {/* Easier to hit than the bar itself. */}
            <path d="M-6-190h12v116h-12z" className="fill-transparent" />
            <rect
              x="-3.6"
              y={-88 - length}
              width="7.2"
              height={length}
              rx="3"
              className={cn(
                fill,
                "transition-opacity",
                day && index !== active && "opacity-30"
              )}
            />
          </g>
        ))}
      </svg>
      <p className="pointer-events-none absolute inset-0 grid place-content-center text-center text-card-foreground">
        <span className="headline text-[clamp(1.25rem,13cqw,5rem)] leading-none tabular-nums">
          {count(day ? day.orders : TOTAL)}
        </span>
        <span className="text-[clamp(0.625rem,4cqw,1rem)] text-muted-foreground">
          {day ? shortDate(day.date) : "orders"}
        </span>
      </p>
    </div>
  )
}
