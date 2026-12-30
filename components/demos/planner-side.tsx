"use client"

import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "@ui-sdk/react/calendar"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  EyeOffIcon,
} from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { time } from "./format"
import {
  DAY,
  dayName,
  firstName,
  HOUR,
  isoDay,
  KIND_IDS,
  KINDS,
  momentsOn,
  NOW,
  upcoming,
  type Kind,
  type Moment,
  type PlanEvent,
} from "./planner-data"

/** In 1 h 40 min today, else the day */
function until(start: Date) {
  const minutes = Math.round((+start - NOW) / 60_000)
  if (isoDay(start) !== data.today) return dayName(start)
  if (minutes < 0) return "Earlier today"
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60 && `${minutes % 60} min`
  return `In ${[hours && `${hours} h`, rest].filter(Boolean).join(" ")}`
}

const FIRST_HOUR = 8
const HOURS = 10
const onStrip = (date: Date) =>
  Math.min(
    100,
    Math.max(0, (((+date % DAY) / HOUR - FIRST_HOUR) / HOURS) * 100)
  )

/** The next appointment, large. Page through what follows, or pick from the day. */
export function NextUp({
  events,
  onShow,
  className,
}: {
  events: PlanEvent[]
  onShow: (moment: Moment) => void
  className?: string
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const next = upcoming(events)
  const index = Math.max(
    0,
    next.findIndex(({ key }) => key === picked)
  )
  const day = next[index] && momentsOn(events, isoDay(next[index].start))
  const shown = day?.find(({ key }) => key === picked) ?? next[index]

  const tile = cn(
    "min-w-0 rounded-xl bg-primary px-4 pt-2.5 pb-4 text-sm font-medium text-primary-foreground",
    className
  )
  if (!shown || !day)
    return (
      <section className={tile}>
        <h3>Next up</h3>
        <p className="mt-1 headline text-6xl leading-none">Nothing</p>
      </section>
    )

  const { event, start, end } = shown
  const [clock, half] = time(start).split(" ")
  const arrow =
    "text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground active:bg-primary-active disabled:opacity-40 dark:hover:bg-primary-hover"
  return (
    <section
      className={cn(
        tile,
        "flex flex-wrap items-end gap-x-5 @4xl:flex-col @4xl:flex-nowrap @4xl:items-stretch @4xl:px-5 @4xl:pt-3.5 @4xl:pb-5"
      )}
    >
      <div className="flex w-full items-center gap-1">
        <h3>{index === 0 && shown === next[0] ? "Next up" : "Coming up"}</h3>
        <p className="mr-1 ml-auto tabular-nums">{until(start)}</p>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="The one before"
          disabled={index === 0}
          onClick={() => setPicked(next[index - 1].key)}
          className={arrow}
        >
          <ChevronLeftIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="The one after"
          disabled={index === next.length - 1}
          onClick={() => setPicked(next[index + 1].key)}
          className={cn(arrow, "-mr-2")}
        >
          <ChevronRightIcon />
        </Button>
      </div>
      <p className="mt-1 headline text-7xl leading-none tabular-nums @4xl:mt-2 @4xl:text-[4.625rem]">
        {clock}
        <span className="ml-1 text-xl tracking-normal">{half}</span>
      </p>
      <div className="min-w-32 flex-1 @4xl:mt-3 @4xl:flex-none">
        <p className="text-lg leading-tight font-semibold tracking-tight text-balance @4xl:text-2xl">
          {event.title}
        </p>
        <p className="mt-0.5">
          Until {time(end)}
          {event.people[0] && `, with ${firstName(event.people[0])}`}
        </p>
      </div>
      <div className="mt-3 flex w-full items-center gap-3 @4xl:mt-auto @4xl:flex-col @4xl:items-stretch @4xl:gap-4 @4xl:pt-5">
        <div className="min-w-0 flex-1 @4xl:flex-none">
          <div
            role="group"
            aria-label={`Appointments, ${dayName(start)}`}
            className="relative h-9 overflow-hidden rounded-md bg-primary-foreground/20"
          >
            {isoDay(start) === data.today && (
              <span
                aria-hidden
                className="absolute inset-y-0 w-0.5 bg-primary-foreground"
                style={{ left: `${onStrip(new Date(NOW))}%` }}
              />
            )}
            {day.map((moment) => (
              <button
                key={moment.key}
                type="button"
                aria-label={`${time(moment.start)}, ${moment.event.title}`}
                aria-pressed={moment.key === shown.key}
                onClick={() => setPicked(moment.key)}
                onPointerEnter={() => setPicked(moment.key)}
                className={cn(
                  "absolute inset-y-1 press rounded-[min(var(--radius-sm),0.375rem)] outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground",
                  moment.key === shown.key
                    ? "bg-primary-foreground"
                    : "bg-primary-foreground/45 hover:bg-primary-foreground/70"
                )}
                style={{
                  left: `${onStrip(moment.start)}%`,
                  width: `${onStrip(moment.end) - onStrip(moment.start)}%`,
                }}
              />
            ))}
          </div>
          <div
            aria-hidden
            className="mt-1 flex justify-between text-[0.6875rem] tabular-nums @max-4xl:hidden"
          >
            <span>8 AM</span>
            <span>1 PM</span>
            <span>6 PM</span>
          </div>
        </div>
        <Button
          size="sm"
          onClick={() => onShow(shown)}
          className="w-fit bg-primary-foreground text-(--primary) hover:bg-primary-foreground/90 active:bg-primary-foreground/80"
        >
          Show in week
        </Button>
      </div>
    </section>
  )
}

/** Pick a day and every view goes there. */
export function MiniMonth({
  date,
  onDateChange,
  className,
}: {
  date: string
  onDateChange: (date: string) => void
  className?: string
}) {
  const [seen, setSeen] = useState(date)
  const [month, setMonth] = useState(date.slice(0, 7))
  if (seen !== date) {
    setSeen(date)
    setMonth(date.slice(0, 7))
  }
  return (
    <Calendar
      className={cn("bg-transparent text-sm text-inherit", className)}
      today={data.today}
      weekStartsOn={1}
      month={month}
      onMonthChange={setMonth}
      value={date}
      onValueChange={(value) =>
        typeof value === "string" && onDateChange(value)
      }
    >
      <div className="flex items-center justify-between">
        <CalendarHeading className="font-semibold" />
        <div className="-mr-1.5 flex">
          <CalendarPrevious render={<Button variant="ghost" size="icon-sm" />}>
            <ChevronLeftIcon aria-hidden />
          </CalendarPrevious>
          <CalendarNext render={<Button variant="ghost" size="icon-sm" />}>
            <ChevronRightIcon aria-hidden />
          </CalendarNext>
        </div>
      </div>
      <CalendarGrid className="mt-1 w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-0.5">
        <CalendarWeekdays>
          {(index) => (
            <CalendarWeekday
              index={index}
              className="h-6 text-xs font-normal text-muted-foreground"
            >
              {({ label }) => label.slice(0, 2)}
            </CalendarWeekday>
          )}
        </CalendarWeekdays>
        <CalendarWeeks>
          {(cell) => (
            <CalendarDay
              value={cell.date}
              className={cn(
                "h-7 cursor-pointer rounded-md text-center tabular-nums outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-selected:bg-primary aria-selected:font-medium aria-selected:text-primary-foreground data-outside:text-muted-foreground",
                cell.date === data.today &&
                  "font-semibold inset-ring-2 inset-ring-primary"
              )}
            />
          )}
        </CalendarWeeks>
      </CalendarGrid>
    </Calendar>
  )
}

/** One solid button per kind. Off means gone from every view. */
export function KindFilters({
  events,
  hidden,
  onToggle,
  className,
}: {
  events: PlanEvent[]
  hidden: Kind[]
  onToggle: (kind: Kind) => void
  className?: string
}) {
  return (
    <div role="group" aria-label="Show" className={className}>
      {KIND_IDS.map((kind) => {
        const on = !hidden.includes(kind)
        const Icon = on ? EyeIcon : EyeOffIcon
        return (
          <button
            key={kind}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(kind)}
            className="shrink-0 grow press rounded-lg text-sm font-medium outline-none [--press:0.985] focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span
              className={cn(
                "flex h-9 items-center gap-2 rounded-[inherit] px-3 transition-colors",
                on
                  ? KINDS[kind].fill
                  : "bg-muted text-muted-foreground in-[button:hover]:text-foreground"
              )}
            >
              <Icon aria-hidden className="size-4" />
              {KINDS[kind].label}
              <span className="ml-auto pl-2 tabular-nums @max-2xl:hidden">
                {events.filter((event) => event.kind === kind).length}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
