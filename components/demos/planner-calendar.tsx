"use client"

import { useEffect, useRef } from "react"

import {
  EventCalendar,
  type EventCalendarClassNames,
  type EventCalendarRenderEventProps,
} from "@/components/reui/event-calendar/event-calendar"
import { EventCalendarMonthView } from "@/components/reui/event-calendar/event-calendar-month-view"
import {
  EventCalendarDaysView,
  EventCalendarWeekView,
} from "@/components/reui/event-calendar/event-calendar-time-grid"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { time } from "./format"
import {
  DAY,
  HOUR,
  isoDay,
  noon,
  NOW,
  reschedule,
  span,
  toEntry,
  type PlanEvent,
} from "./planner-data"
import { EventFace, Faces } from "./planner-event"

const FIRST_HOUR = 8
const LAST_HOUR = 18
/** Room for the weekday names and the end of the week before. */
const WEEK_BEFORE = 96

/*
 * The calendar marks the real today. This shop lives on October 15, so its
 * marks are switched off here and `dayClassName` brings ours.
 */
const CLASS_NAMES: EventCalendarClassNames = {
  event: "min-h-[calc(var(--ec-month-bar-h)-0.125rem)] inset-ring-0 press",
  monthDayHeader: "text-xs",
  monthDayNumber:
    "size-6 bg-transparent font-medium text-inherit tabular-nums rounded-sm",
  monthCellFooter: "order-first h-7 justify-start px-1 pt-1 pb-0",
  monthCellContent: "pt-0 pb-1",
  monthBarOverlay: "pt-7",
  monthHeader: "sticky top-0 z-20 bg-card",
  timeGridHeader: "[&_[data-slot=event-calendar-day-header]]:text-inherit!",
  dragCarry: "opacity-100 shadow-none",
}
const TODAY =
  "bg-primary-3! [&_[data-slot=event-calendar-month-day-number]]:bg-primary [&_[data-slot=event-calendar-month-day-number]]:text-primary-foreground"

const weekday = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  timeZone: "UTC",
})

function DayHeader({ day }: { day: Date }) {
  const today = isoDay(day) === data.today
  return (
    <span className="flex flex-wrap items-center gap-x-2">
      <span
        className={cn(
          "headline text-2xl leading-none tabular-nums",
          today &&
            "-my-0.5 rounded-sm bg-primary px-1.5 py-0.5 text-primary-foreground"
        )}
      >
        {day.getUTCDate()}
      </span>
      <span className="font-normal text-muted-foreground">
        {weekday.format(day)}
      </span>
    </span>
  )
}

function Face({ occurrence, view }: EventCalendarRenderEventProps<PlanEvent>) {
  const event = occurrence.event.data
  if (!event) return null
  const hours = (+occurrence.end - +occurrence.start) / HOUR
  if (view === "month" || occurrence.allDay)
    return (
      <EventFace event={event} className="items-center gap-1 px-1.5">
        <span className="min-w-0 flex-1 truncate">{event.title}</span>
        {!occurrence.allDay && (
          <span className="hidden shrink-0 tabular-nums @[10rem]:inline">
            {time(occurrence.start)}
          </span>
        )}
      </EventFace>
    )
  return (
    <EventFace
      event={event}
      className={cn("px-2", hours < 0.75 ? "items-center" : "flex-col py-1.5")}
    >
      <span
        className={cn(
          "w-full leading-tight font-semibold",
          hours < 1 ? "truncate" : hours < 1.5 ? "line-clamp-2" : "line-clamp-3"
        )}
      >
        {event.title}
      </span>
      {hours >= 1 && (
        <span className="mt-0.5 hidden tabular-nums @[6rem]:block">
          {time(occurrence.start)}
        </span>
      )}
      {hours >= 1.5 && (
        <Faces
          people={event.people}
          className="absolute right-1.5 bottom-1.5 hidden @[6rem]:flex"
        />
      )}
    </EventFace>
  )
}

/** The line for the time, on today's column only. */
function NowLine({ day }: { day: Date }) {
  if (isoDay(day) !== data.today) return null
  const hours = (NOW % DAY) / HOUR - FIRST_HOUR
  return (
    <span
      className="absolute inset-x-0 h-0.5 bg-foreground"
      style={{ top: `calc(var(--ec-hour-height) * ${hours})` }}
    />
  )
}

export function PlannerCalendar({
  view,
  events,
  date,
  narrow,
  dark,
  quiet,
  onChange,
  onOpen,
  onAdd,
}: {
  view: "month" | "week"
  events: PlanEvent[]
  date: string
  /** Room for three days instead of a week. */
  narrow: boolean
  dark: boolean
  /** Holds the tooltips back while details are open. */
  quiet: boolean
  onChange: (id: string, patch: Partial<PlanEvent>) => void
  onOpen: (id: string, anchor: HTMLElement) => void
  onAdd: (slot: Pick<PlanEvent, "start" | "end" | "allDay">) => void
}) {
  const month = useRef<HTMLDivElement>(null)
  const TimeView = narrow ? EventCalendarDaysView : EventCalendarWeekView

  // The month is as tall as its events, so bring the chosen week into view.
  useEffect(() => {
    const cell = month.current?.querySelector(
      `[data-ec-day="${+noon(date) - DAY / 2}"]`
    )
    const row = cell?.parentElement
    if (view === "month" && row)
      month.current?.scrollTo({ top: row.offsetTop - WEEK_BEFORE })
  }, [view, date])

  return (
    <EventCalendar<PlanEvent>
      events={events.map(toEntry)}
      view={view === "week" && narrow ? "days" : view}
      views={["month", "week", "days"]}
      dayCount={3}
      date={noon(date)}
      timeZone="UTC"
      locale="en-US"
      weekStartsOn={1}
      nowIndicator={false}
      enableShortcuts={false}
      fixedWeeks={false}
      scrollMode={view === "month" ? "page" : "contained"}
      maxEventsPerCell={99}
      viewSettings={{ weekends: view === "month" || narrow }}
      scrollToHour={FIRST_HOUR}
      offDays={{ className: "bg-muted/70 dark:bg-muted/40" }}
      dayClassName={(day) => (isoDay(day) === data.today ? TODAY : undefined)}
      todayClassName="border-b border-b-border bg-transparent"
      eventTooltip={quiet ? false : { delay: 500 }}
      renderEventTooltip={({ occurrence: { event, start, end, allDay } }) =>
        `${event.title}, ${span({ start, end, allDay })}`
      }
      classNames={{
        ...CLASS_NAMES,
        // The dragged copy hangs on <body>, outside our data-mode wrapper.
        dragCarry: cn(CLASS_NAMES.dragCarry, dark && "dark"),
      }}
      renderEvent={Face}
      renderDayHeader={({ day, view }) =>
        view === "month" ? undefined : <DayHeader day={day} />
      }
      renderDayColumnBackground={NowLine}
      onEventClick={({ eventId }, { currentTarget }) =>
        onOpen(eventId, currentTarget as HTMLElement)
      }
      onEventUpdate={(update) => {
        if (update.event.data)
          onChange(update.event.id, reschedule(update.event.data, update))
      }}
      onSlotClick={({ date: start, end, allDay }) =>
        onAdd({ start, end: end ?? new Date(+start + DAY), allDay })
      }
      onSelectSlot={({ start, end, allDay }) => onAdd({ start, end, allDay })}
      className="min-h-0 flex-1 text-xs [--ec-gutter-width:3.5rem] [--ec-month-bar-h:1.5rem] [--ec-slot-line-color:var(--border)]"
    >
      {view === "month" ? (
        <div
          ref={month}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <EventCalendarMonthView className="border-t-0" />
        </div>
      ) : (
        <TimeView
          dayStartHour={FIRST_HOUR}
          dayEndHour={LAST_HOUR}
          style={{ "--ec-hour-height": "3.75rem" } as React.CSSProperties}
        />
      )}
    </EventCalendar>
  )
}
