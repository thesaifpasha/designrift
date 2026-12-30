import { useState } from "react"

import { cn } from "@/lib/utils"

import { Scrub } from "./dashboard-scrub"
import { CATEGORIES, spread, type Figures } from "./dashboard-shop"
import { data } from "./data"
import { count, money, shortDate, shortMoney } from "./format"
import { Tile } from "./showcase-tiles"

type Weekly = Figures["weekly"]

const weekOf = (week: Weekly[number]) => `Week of ${shortDate(week.week)}`

/** A band between two lines, from edge to edge of a 100 by 100 field. */
function band(top: number[], bottom: number[]) {
  const step = 100 / (top.length - 1)
  const curve = (line: number[], from: number, direction: 1 | -1) =>
    line
      .slice(1)
      .map((y, index) => {
        const x = from + direction * step * index
        const middle = x + (direction * step) / 2
        return `C${middle} ${line[index]} ${middle} ${y} ${x + direction * step} ${y}`
      })
      .join("")
  const back = [...bottom].reverse()
  return `M0 ${top[0]}${curve(top, 0, 1)}L100 ${back[0]}${curve(back, 100, -1)}Z`
}

/** The areas on top of each other, the first one at the bottom. */
function stack(weekly: Weekly, categories: typeof CATEGORIES, most: number) {
  let floor = weekly.map(() => 100)
  return categories.map(({ id, fill }) => {
    const top = floor.map((y, index) => y - (weekly[index][id] / most) * 100)
    const path = band(top, floor)
    floor = top
    return { id, fill, path }
  })
}

/** Point at a week to read it. The names switch their area on and off. */
export function CategoryTile({
  weekly,
  className,
}: {
  weekly: Weekly
  className?: string
}) {
  const [active, setActive] = useState<number | null>(null)
  const [hidden, setHidden] = useState<string[]>([])
  const shown = CATEGORIES.filter(({ id }) => !hidden.includes(id))
  const totals = weekly.map((week) =>
    shown.reduce((sum, { id }) => sum + week[id], 0)
  )
  const most = Math.max(...totals) * 1.04
  const weeks = active === null ? weekly : [weekly[active]]

  return (
    <Tile className={cn("flex flex-col overflow-hidden p-0", className)}>
      <div className="flex justify-between gap-3 px-4 pt-3.5 font-semibold">
        <h3>
          {active === null ? "Revenue by category" : weekOf(weekly[active])}
        </h3>
        <p className="tabular-nums">
          {money(
            active === null
              ? totals.reduce((sum, total) => sum + total, 0)
              : totals[active]
          )}
        </p>
      </div>
      <div
        role="group"
        aria-label="Categories"
        className="mt-1.5 grid grid-cols-5 gap-1 px-2.5"
      >
        {CATEGORIES.map(({ id, label, fill }) => {
          const on = !hidden.includes(id)
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              disabled={on && shown.length === 1}
              onClick={() =>
                setHidden(
                  on ? [...hidden, id] : hidden.filter((entry) => entry !== id)
                )
              }
              className="min-w-0 press rounded-md p-1.5 text-left text-xs outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-[min(var(--radius-sm),0.25rem)] transition-opacity",
                  !on && "opacity-20"
                )}
                style={{ background: fill }}
              />
              <span className="mt-1.5 block truncate">{label}</span>
              <span className="block font-semibold tabular-nums">
                {on
                  ? shortMoney(weeks.reduce((sum, week) => sum + week[id], 0))
                  : "Off"}
              </span>
            </button>
          )
        })}
      </div>
      <Scrub
        points
        label="Revenue by category, week by week"
        count={weekly.length}
        active={active}
        onActiveChange={setActive}
        text={(index) => `${weekOf(weekly[index])}, ${money(totals[index])}`}
        className="relative mt-1 min-h-20 flex-1 focus-visible:ring-inset"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          className="absolute inset-0 size-full"
        >
          {stack(weekly, shown, most).map(({ id, fill, path }) => (
            <path
              key={id}
              d={path}
              fill={fill}
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              className="stroke-card"
            />
          ))}
        </svg>
        {active !== null && (
          <span
            aria-hidden
            className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground"
            style={{ left: `${(active / (weekly.length - 1)) * 100}%` }}
          />
        )}
      </Scrub>
    </Tile>
  )
}

/** One thick bar. Each channel is as wide as its share. */
export function ChannelTile({
  channels,
  className,
}: {
  channels: Figures["channels"]
  className?: string
}) {
  const [active, setActive] = useState<string | null>(null)
  const total = channels.reduce((sum, { revenue }) => sum + revenue, 0)
  const dim = (id: string) => active !== null && active !== id && "opacity-35"

  return (
    <Tile className={cn("flex flex-col", className)}>
      <h3 className="flex justify-between gap-3 font-semibold">
        Sales by channel
        <span className="font-normal text-muted-foreground">Last 30 days</span>
      </h3>
      <div
        aria-hidden
        onPointerLeave={() => setActive(null)}
        className="mt-2.5 flex min-h-10 flex-1 overflow-hidden rounded-lg"
      >
        {channels.map(({ id, revenue }, index) => (
          <span
            key={id}
            onPointerEnter={() => setActive(id)}
            className={cn(
              "border-l-2 border-card transition-opacity first:border-l-0",
              dim(id)
            )}
            style={{
              width: `${(revenue / total) * 100}%`,
              background: `var(--chart-${index + 1})`,
            }}
          />
        ))}
      </div>
      <ul
        onPointerLeave={() => setActive(null)}
        className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2.5 @md:grid-cols-5"
      >
        {channels.map(({ id, label, revenue }, index) => (
          <li
            key={id}
            onPointerEnter={() => setActive(id)}
            className={cn(
              "min-w-0 transition-opacity first:col-span-2 @md:first:col-span-1",
              dim(id)
            )}
          >
            <span className="flex items-center gap-1.5 text-xs">
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-[min(var(--radius-sm),0.2rem)]"
                style={{ background: `var(--chart-${index + 1})` }}
              />
              <span className="truncate">{label}</span>
            </span>
            <span className="flex items-baseline gap-x-2 tabular-nums @md:flex-col @2xl:flex-row">
              <span className="headline text-2xl">
                {Math.round((revenue / total) * 100)}%
              </span>
              <span className="text-xs text-muted-foreground">
                {money(revenue)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Tile>
  )
}

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]
/** How a day fills up, two hours at a time from midnight. */
const WORKDAY = [2, 1, 1, 5, 8, 9, 13, 9, 8, 13, 19, 12]
const WEEKEND = [3, 1, 1, 3, 8, 15, 14, 12, 11, 12, 13, 7]
const COLUMNS = WORKDAY.length
const THURSDAY_AT_TWO = 3 * COLUMNS + 7

const BUSY = WEEKDAYS.flatMap((_, weekday) =>
  spread(
    data.revenue
      .slice(-84)
      .filter(({ date }) => (new Date(date).getUTCDay() + 6) % 7 === weekday)
      .reduce((sum, { orders }) => sum + orders, 0),
    weekday < 5 ? WORKDAY : WEEKEND
  )
)
const MOST = Math.max(...BUSY)
const SHADES = [
  "bg-primary-3",
  "bg-primary-5",
  "bg-primary-7",
  "bg-primary-9",
  "bg-primary-11",
]

const clock = (hour: number) =>
  hour % 12 === 0
    ? hour % 24 === 0
      ? "midnight"
      : "noon"
    : `${hour % 12} ${hour < 12 ? "AM" : "PM"}`
const slot = (index: number) => {
  const from = (index % COLUMNS) * 2
  return `${WEEKDAYS[Math.floor(index / COLUMNS)]}, ${clock(from)} to ${clock(from + 2)}`
}

export function HeatTile({
  added,
  className,
}: {
  added: number
  className?: string
}) {
  const [active, setActive] = useState<number | null>(null)
  const cells = BUSY.map((orders, index) =>
    index === THURSDAY_AT_TWO ? orders + added : orders
  )
  const shown = active ?? BUSY.indexOf(MOST)

  return (
    <Tile className={cn("flex flex-col", className)}>
      <h3 className="font-semibold">
        {active === null ? "Busiest hours" : `${count(cells[shown])} orders`}
      </h3>
      <p className="truncate text-xs text-muted-foreground">{slot(shown)}</p>
      <div className="mt-2.5 flex min-h-28 flex-1 gap-1.5 text-[0.6875rem] leading-none text-muted-foreground">
        <div aria-hidden className="grid grid-rows-7 items-center">
          {WEEKDAYS.map((day) => (
            <span key={day}>{day.slice(0, 2)}</span>
          ))}
        </div>
        <Scrub
          label="Orders by weekday and hour in the last 12 weeks"
          count={cells.length}
          columns={COLUMNS}
          active={active}
          onActiveChange={setActive}
          text={(index) => `${slot(index)}, ${cells[index]} orders`}
          className="-m-px grid flex-1 grid-cols-12 grid-rows-7 rounded-sm"
        >
          {cells.map((orders, index) => (
            <span key={index} className="p-px">
              <span
                className={cn(
                  "block h-full rounded-[min(var(--radius-sm),0.25rem)]",
                  SHADES[Math.min(4, Math.floor((orders / MOST) * 5))],
                  index === shown && "ring-2 ring-foreground"
                )}
              />
            </span>
          ))}
        </Scrub>
      </div>
    </Tile>
  )
}

/** First and returning customers, side by side for every week. */
export function CustomerTile({
  weekly,
  className,
}: {
  weekly: Weekly
  className?: string
}) {
  const [active, setActive] = useState<number | null>(null)
  const weeks = active === null ? weekly : [weekly[active]]
  const returning = weeks.reduce((sum, week) => sum + week.returning, 0)
  const first = weeks.reduce((sum, week) => sum + week.firstTime, 0)
  const most = Math.max(
    ...weekly.map((week) => week.returning + week.firstTime)
  )

  return (
    <Tile
      className={cn(
        "flex flex-col border-invert bg-invert text-invert-foreground",
        className
      )}
    >
      <h3 className="font-medium">
        {active === null ? "Came back" : weekOf(weekly[active])}
      </h3>
      <p className="mt-1 headline text-6xl leading-none tabular-nums">
        {Math.round((returning / (returning + first)) * 100)}%
      </p>
      <Scrub
        label="Returning customers per week"
        count={weekly.length}
        active={active}
        onActiveChange={setActive}
        text={(index) =>
          `${weekOf(weekly[index])}, ${weekly[index].returning} returning, ${weekly[index].firstTime} first orders`
        }
        className="mt-3 flex min-h-14 flex-1 items-end rounded-sm"
      >
        {weekly.map((week, index) => (
          <span
            key={week.week}
            className={cn(
              "flex h-full flex-1 flex-col justify-end gap-0.5 px-px transition-opacity",
              active !== null && active !== index && "opacity-40"
            )}
          >
            <span
              className="rounded-[min(var(--radius-sm),0.25rem)] border border-invert-foreground"
              style={{ height: `${(week.firstTime / most) * 100}%` }}
            />
            <span
              className="rounded-[min(var(--radius-sm),0.25rem)] bg-invert-foreground"
              style={{ height: `${(week.returning / most) * 100}%` }}
            />
          </span>
        ))}
      </Scrub>
      <ul className="mt-2.5 flex flex-wrap gap-x-3 text-xs tabular-nums">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 bg-invert-foreground" />
          {count(returning)} returning
        </li>
        <li className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="size-2 border border-invert-foreground"
          />
          {count(first)} first
        </li>
      </ul>
    </Tile>
  )
}
