import { useState } from "react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { Scrub } from "./dashboard-scrub"
import { spread } from "./dashboard-shop"
import type { RevenueDay } from "./data"
import { count, growth, money, shortDate } from "./format"
import { Tile } from "./showcase-tiles"

/** A part is what you point at: a week or a day. */
const PERIODS = [
  { name: "12 weeks", days: 84, part: 7 },
  { name: "30 days", days: 30, part: 1 },
]

const sum = (days: RevenueDay[], key: Exclude<keyof RevenueDay, "date">) =>
  days.reduce((total, day) => total + day[key], 0)

/*
 * `text-primary` is a readable shade for pages. On the primary foreground the
 * color itself is the safe one, hence `text-(--primary)`.
 */

/** Every bar is a day. With twelve weeks on show, you point at whole weeks. */
export function RevenueTile({
  days: all,
  className,
}: {
  days: RevenueDay[]
  className?: string
}) {
  const [period, setPeriod] = useState(PERIODS[0])
  const [active, setActive] = useState<number | null>(null)

  const days = all.slice(-period.days)
  const best = Math.max(...days.map((day) => day.revenue))
  const parts = Array.from({ length: days.length / period.part }, (_, index) =>
    days.slice(index * period.part, (index + 1) * period.part)
  )
  const title = (index: number) =>
    `${period.part > 1 ? "Week of " : ""}${shortDate(parts[index][0].date)}`
  const shown = active === null ? days : parts[active]
  const revenue = sum(shown, "revenue")
  const orders = sum(shown, "orders")

  return (
    <Tile
      className={cn(
        "flex flex-col border-primary bg-primary pb-0 text-primary-foreground @2xl:px-5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-medium">
          {active === null ? "Revenue" : title(active)}
        </h3>
        <ToggleGroup
          aria-label="Period"
          size="sm"
          spacing={0}
          deselectable={false}
          value={[period.name]}
          onValueChange={([name]) => {
            setActive(null)
            setPeriod(PERIODS.find((entry) => entry.name === name) ?? period)
          }}
          className="-mt-1 -mr-1 gap-1"
        >
          {PERIODS.map(({ name }) => (
            <ToggleGroupItem
              key={name}
              value={name}
              className="press rounded-md! px-2.5! hover:bg-primary-hover hover:text-primary-foreground focus-visible:ring-primary-foreground aria-pressed:bg-primary-foreground aria-pressed:text-(--primary)"
            >
              {name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <p className="mt-1 headline text-6xl leading-none tabular-nums @2xl:text-7xl @4xl:text-8xl">
        {money(revenue)}
      </p>
      <p className="mt-2 font-medium tabular-nums">
        {growth(revenue, sum(shown, "previous"))}, {count(orders)} orders,{" "}
        {money(revenue / orders)} each
      </p>
      <Scrub
        label={`Revenue per ${period.part > 1 ? "week" : "day"}`}
        count={parts.length}
        active={active}
        onActiveChange={setActive}
        text={(index) =>
          `${title(index)}, ${money(sum(parts[index], "revenue"))}`
        }
        className="mt-3 flex min-h-20 flex-1 rounded-sm focus-visible:ring-primary-foreground"
      >
        {parts.map((part, index) => (
          <span
            key={part[0].date}
            className={cn(
              "flex h-full flex-1 items-end gap-px",
              period.part > 1 ? "px-0.5 @2xl:px-1" : "px-px @2xl:px-0.5"
            )}
          >
            {part.map(({ date, revenue: amount }) => (
              <span
                key={date}
                className={cn(
                  "flex-1 origin-bottom rounded-t-[min(var(--radius-sm),0.25rem)] transition-[scale,opacity] duration-200 ease-out motion-reduce:transition-none starting:scale-y-0",
                  "bg-primary-foreground",
                  active === index
                    ? "opacity-100"
                    : active !== null
                      ? "opacity-30"
                      : amount > best * 0.82
                        ? "opacity-100"
                        : amount > best * 0.66
                          ? "opacity-60"
                          : "opacity-35"
                )}
                style={{ height: `${(amount / best) * 100}%` }}
              />
            ))}
          </span>
        ))}
      </Scrub>
    </Tile>
  )
}

/** When today's orders came in, from six in the morning until now. */
const FIRST_HOUR = 6
const MORNING = [1, 1, 2, 3, 3, 4, 4, 3, 3]

const hour = (value: number) =>
  `${value % 12 || 12} ${value % 24 < 12 ? "AM" : "PM"}`

/** One block is one order. */
export function TodayTile({
  days,
  added,
}: {
  days: RevenueDay[]
  added: number
}) {
  const [active, setActive] = useState<number | null>(null)
  const today = days[days.length - 1]
  const hours = spread(today.orders - added, MORNING)
  hours[hours.length - 1] += added
  const rows = Math.max(5, ...hours)

  return (
    <Tile className="flex min-h-32 gap-4 border-highlight bg-highlight text-highlight-foreground">
      <div className="flex shrink-0 flex-col">
        <h3 className="font-medium">
          {active === null ? "Orders today" : hour(FIRST_HOUR + active)}
        </h3>
        <p className="mt-1 headline text-7xl leading-none tabular-nums">
          {active === null ? today.orders : hours[active]}
        </p>
        <p className="mt-auto pt-1 font-medium">
          {active === null
            ? growth(today.orders, today.previousOrders)
            : "orders"}
        </p>
      </div>
      <Scrub
        label="Orders today by hour"
        count={hours.length}
        active={active}
        onActiveChange={setActive}
        text={(index) => `${hour(FIRST_HOUR + index)}, ${hours[index]} orders`}
        className="flex min-w-0 flex-1 rounded-sm focus-visible:ring-highlight-foreground"
      >
        {hours.map((orders, index) => (
          <span
            key={index}
            className={cn(
              "flex flex-1 flex-col-reverse gap-0.5 px-px transition-opacity",
              active !== null && active !== index && "opacity-40"
            )}
          >
            {Array.from({ length: orders }, (_, block) => (
              <span
                key={block}
                className="origin-bottom rounded-[min(var(--radius-sm),0.25rem)] bg-highlight-foreground transition-[scale] duration-250 ease-out motion-reduce:transition-none starting:scale-0"
                style={{ height: `calc(${100 / rows}% - 2px)` }}
              />
            ))}
          </span>
        ))}
      </Scrub>
    </Tile>
  )
}

const GOAL = 100_000
const PIECES = 20
const OCTOBER = 31

/** Each piece is five percent. Point at one to see when it was reached. */
export function GoalTile({ days }: { days: RevenueDay[] }) {
  const [active, setActive] = useState<number | null>(null)
  const october = days.filter(({ date }) => date >= "2026-10-01")
  const revenue = sum(october, "revenue")
  const share = revenue / GOAL
  const pace = revenue / october.length

  const reached = (index: number) => {
    const amount = ((index + 1) / PIECES) * GOAL
    let total = 0
    const day = october.find((entry) => (total += entry.revenue) >= amount)
    if (day) return `${money(amount)} on ${shortDate(day.date)}`
    const expected = Math.ceil(amount / pace)
    return expected > OCTOBER
      ? `${money(amount)} needs a faster pace`
      : `${money(amount)} by Oct ${expected} at this pace`
  }

  return (
    <Tile className="flex min-h-32 flex-col border-primary-6 bg-primary-3 text-primary-12">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium">October goal</h3>
        <p className="font-medium tabular-nums">{money(GOAL)}</p>
      </div>
      <p className="mt-1 headline text-5xl leading-none tabular-nums">
        {Math.round(share * 100)}%
      </p>
      <Scrub
        label="October goal"
        count={PIECES}
        active={active}
        onActiveChange={setActive}
        text={reached}
        className="mt-auto flex h-9 rounded-sm pt-2"
      >
        {Array.from({ length: PIECES }, (_, index) => {
          const filled = Math.min(1, Math.max(0, share * PIECES - index))
          return (
            <span key={index} className="flex-1 px-px">
              <span
                className={cn(
                  "block h-full overflow-hidden rounded-[min(var(--radius-sm),0.25rem)] bg-primary-12/15",
                  index === active && "ring-2 ring-primary-12"
                )}
              >
                <span
                  className="block h-full origin-left bg-primary transition-[scale] duration-250 ease-out motion-reduce:transition-none"
                  style={{ scale: `${filled} 1` }}
                />
              </span>
            </span>
          )
        })}
      </Scrub>
      <p className="mt-2 truncate text-xs tabular-nums">
        {active === null
          ? `${money(revenue)} after ${october.length} days`
          : reached(active)}
      </p>
    </Tile>
  )
}
