"use client"

import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { shortDate } from "./format"
import { PRIMARY } from "./parts"
import { PlannerCalendar } from "./planner-calendar"
import {
  addDays,
  DAY,
  HOUR,
  KIND_IDS,
  isoDay,
  NEW_TITLE,
  noon,
  PLAN,
  type Kind,
  type PlanEvent,
  type PlannerView,
} from "./planner-data"
import { EventDetails, type Opened } from "./planner-details"
import { timelineDays } from "./planner-scroll"
import { KindFilters, MiniMonth, NextUp } from "./planner-side"
import { PlannerTimeline } from "./planner-timeline"

const VIEWS: { id: PlannerView; label: string }[] = [
  { id: "timeline", label: "Timeline" },
  { id: "month", label: "Month" },
  { id: "week", label: "Week" },
]

const longMonth = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

/** The launch of the autumn collection: a timeline, a month and a week. */
export function PlannerDemo() {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const added = useRef(0)
  const closedAt = useRef(0)
  const { width, height } = useSize(stage)
  const [events, setEvents] = useState(PLAN)
  const [view, setView] = useState<PlannerView>("timeline")
  const [date, setDate] = useState(data.today)
  // Going back to today turns the small month there too, wherever it was.
  const [returns, setReturns] = useState(0)
  const [hidden, setHidden] = useState<Kind[]>([])
  const [opened, setOpened] = useState<Opened | null>(null)
  const [detailed, setDetailed] = useState(false)
  const [mode, setMode] = useState<string>()

  const narrow = width < 560
  const visible = events.filter(({ kind }) => !hidden.includes(kind))

  const change = useCallback(
    (id: string, patch: Partial<PlanEvent>) =>
      setEvents((now) =>
        now.map((event) => (event.id === id ? { ...event, ...patch } : event))
      ),
    []
  )
  const open = (id: string, anchor: HTMLElement, fresh = false) => {
    setOpened({ id, anchor, mode, fresh })
    setDetailed(true)
  }
  const close = () => {
    closedAt.current = performance.now()
    setDetailed(false)
  }

  /** Adds an event of the first kind on show and opens it to be named. */
  function add(slot: Pick<PlanEvent, "start" | "end" | "allDay">) {
    // The press that closed the details isn't meant for the day behind them.
    if (performance.now() - closedAt.current < 400) return
    const id = `new-${++added.current}`
    const kind = KIND_IDS.find((id) => !hidden.includes(id)) ?? KIND_IDS[0]
    flushSync(() => {
      if (hidden.includes(kind))
        setHidden(hidden.filter((other) => other !== kind))
      setEvents([
        ...events,
        { ...slot, id, kind, title: NEW_TITLE, people: ["CR"] },
      ])
    })
    const face = root.current?.querySelector<HTMLElement>(
      `[data-plan-event="${id}"]`
    )
    const anchor = face?.closest("button") ?? stage.current
    if (anchor) open(id, anchor, true)
  }
  function addHere() {
    const start = new Date(+noon(date) - DAY / 2)
    if (view === "timeline")
      add({ start, end: new Date(+start + 7 * DAY), allDay: true })
    else
      add({
        start: new Date(+start + 14 * HOUR),
        end: new Date(+start + 15.5 * HOUR),
        allDay: false,
      })
  }

  function step(by: 1 | -1) {
    if (view === "month") {
      const [year, month] = date.split("-").map(Number)
      setDate(isoDay(new Date(Date.UTC(year, month - 1 + by, 1, 12))))
    } else {
      setDate(addDays(date, by * (view === "timeline" ? 14 : narrow ? 3 : 7)))
    }
  }

  return (
    <div
      ref={root}
      onPointerDownCapture={() =>
        setMode(root.current?.closest<HTMLElement>("[data-mode]")?.dataset.mode)
      }
      className="@container h-full w-full overflow-hidden bg-background text-foreground"
    >
      <div className="flex h-full flex-col gap-3 overflow-y-auto p-3 @4xl:flex-row">
        <h2 className="sr-only">Launch of the autumn collection</h2>
        <aside
          aria-label="Next up and filters"
          className="flex shrink-0 flex-col gap-3 @4xl:w-72 @4xl:overflow-y-auto"
        >
          <NextUp
            events={visible}
            onShow={({ start }) => {
              setDate(isoDay(start))
              setView("week")
            }}
            className="shrink-0 @4xl:flex-1"
          />
          <div className="shrink-0 rounded-xl border bg-card p-3 text-card-foreground @max-4xl:hidden">
            <MiniMonth key={returns} date={date} onDateChange={setDate} />
          </div>
          <KindFilters
            events={events}
            hidden={hidden}
            onToggle={(kind) =>
              setHidden(
                hidden.includes(kind)
                  ? hidden.filter((other) => other !== kind)
                  : [...hidden, kind]
              )
            }
            className="-mx-3 no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto px-3 py-1 @4xl:mx-0 @4xl:flex-col @4xl:overflow-visible @4xl:p-0"
          />
        </aside>
        <section
          ref={stage}
          aria-label="Plan"
          className="flex min-h-120 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground @4xl:min-h-0"
        >
          <header className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-2.5 border-b p-3">
            <h3
              aria-live="polite"
              className="mr-auto pl-1 headline text-2xl leading-none tabular-nums"
            >
              {title(view, date, width, narrow)}
            </h3>
            <div className="flex items-center">
              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Go to a day"
                      className="@4xl:hidden"
                    />
                  }
                >
                  <CalendarIcon />
                </PopoverTrigger>
                <PopoverContent data-mode={mode} className="rounded-xl p-3">
                  <MiniMonth key={returns} date={date} onDateChange={setDate} />
                </PopoverContent>
              </Popover>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Back"
                onClick={() => step(-1)}
              >
                <ChevronLeftIcon />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDate(data.today)
                  setReturns(returns + 1)
                }}
              >
                Today
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Forward"
                onClick={() => step(1)}
              >
                <ChevronRightIcon />
              </Button>
            </div>
            <ViewPicker view={view} onViewChange={setView} />
            <Button size="sm" onClick={addHere} className={PRIMARY}>
              <PlusIcon data-icon="inline-start" />
              Add
            </Button>
          </header>
          {width > 0 &&
            (view === "timeline" ? (
              <PlannerTimeline
                events={visible}
                hidden={hidden}
                date={date}
                width={width}
                height={height}
                onDateChange={setDate}
                onChange={change}
                onOpen={(id, anchor) => open(id, anchor)}
              />
            ) : (
              <PlannerCalendar
                view={view}
                events={visible}
                date={date}
                narrow={narrow}
                dark={mode === "dark"}
                quiet={detailed}
                onChange={change}
                onOpen={(id, anchor) => open(id, anchor)}
                onAdd={add}
              />
            ))}
        </section>
      </div>
      <EventDetails
        open={detailed}
        opened={opened}
        root={root}
        event={visible.find(({ id }) => id === opened?.id)}
        onChange={(patch) => opened && change(opened.id, patch)}
        onDelete={() => {
          setEvents(events.filter(({ id }) => id !== opened?.id))
          close()
        }}
        onClose={close}
      />
    </div>
  )
}

/** The days on screen, in words. */
function title(
  view: PlannerView,
  date: string,
  width: number,
  narrow: boolean
) {
  if (view === "month") return longMonth.format(noon(date))
  const monday = addDays(date, -((noon(date).getUTCDay() + 6) % 7))
  const [first, last] =
    view === "timeline"
      ? timelineDays(date, width)
      : narrow
        ? [date, addDays(date, 2)]
        : [monday, addDays(monday, 4)]
  const sameMonth = first.slice(0, 7) === last.slice(0, 7)
  return `${shortDate(first)} to ${sameMonth ? Number(last.slice(8)) : shortDate(last)}`
}

/** The marker slides, so you can see where the choice went. */
function ViewPicker({
  view,
  onViewChange,
}: {
  view: PlannerView
  onViewChange: (view: PlannerView) => void
}) {
  const index = VIEWS.findIndex(({ id }) => id === view)
  return (
    <ToggleGroup
      aria-label="View"
      size="sm"
      spacing={0}
      deselectable={false}
      value={[view]}
      onValueChange={([value]) => onViewChange(value as PlannerView)}
      className="relative w-60 rounded-lg bg-muted p-1 @max-2xl:grow @max-2xl:basis-60"
    >
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-md bg-invert transition-transform duration-200 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {VIEWS.map(({ id, label }) => (
        <ToggleGroupItem
          key={id}
          value={id}
          className={cn(
            "relative h-7 flex-1 press rounded-md! bg-transparent! px-1! text-xs aria-pressed:text-invert-foreground"
          )}
        >
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSize({
        width: Math.round(contentRect.width),
        height: Math.round(contentRect.height),
      })
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref])
  return size
}
