"use client"

import { useState } from "react"

import {
  EventCalendar,
  type EventCalendarRenderEventProps,
} from "@/components/reui/event-calendar/event-calendar"
import { EventCalendarAgendaView } from "@/components/reui/event-calendar/event-calendar-agenda-view"
import { EventCalendarContent } from "@/components/reui/event-calendar/event-calendar-content"
import {
  EventCalendarNav,
  EventCalendarNavNext,
  EventCalendarNavPrev,
  EventCalendarTitle,
} from "@/components/reui/event-calendar/event-calendar-nav"
import { EventCalendarWeekView } from "@/components/reui/event-calendar/event-calendar-time-grid"
import type { CalendarEvent } from "@/components/reui/event-calendar/event-calendar-types"

import { cn } from "@/lib/utils"

import { data, type EventKind } from "./data"
import { time } from "./format"

const COLORS: Record<EventKind, string> = {
  team: "var(--chart-1)",
  studio: "var(--chart-2)",
  buying: "var(--chart-3)",
  marketing: "var(--chart-4)",
  stock: "var(--info)",
  shipping: "var(--success)",
  problem: "var(--destructive)",
}
const LEGEND: { kind: EventKind; label: string }[] = [
  { kind: "team", label: "Team" },
  { kind: "studio", label: "Studio" },
  { kind: "buying", label: "Buying" },
  { kind: "marketing", label: "Marketing" },
  { kind: "shipping", label: "Shipping" },
]
const WEEK = new Date(`${data.today}T12:00:00Z`)

const initialEvents: CalendarEvent[] = data.events.map((event) => ({
  id: event.id,
  title: event.title,
  start: new Date(event.start),
  end: new Date(event.end),
  color: COLORS[event.kind],
  recurrence: event.weekly ? { freq: "weekly" } : undefined,
}))

// Opaque, so the hour lines don't run through the text.
const chip =
  "rounded-[min(var(--radius-sm),0.5rem)] bg-[color-mix(in_oklab,var(--ec-event-color)_18%,var(--card))] hover:bg-[color-mix(in_oklab,var(--ec-event-color)_28%,var(--card))] data-selected:bg-[color-mix(in_oklab,var(--ec-event-color)_34%,var(--card))] dark:bg-[color-mix(in_oklab,var(--ec-event-color)_28%,var(--card))] dark:hover:bg-[color-mix(in_oklab,var(--ec-event-color)_38%,var(--card))]"

function Chip({
  occurrence: { event, start, end },
}: EventCalendarRenderEventProps) {
  const short = end.getTime() - start.getTime() < 45 * 60_000
  return (
    <>
      <span
        className={cn(
          "w-full font-medium",
          short ? "truncate" : "line-clamp-2 leading-snug"
        )}
      >
        {event.title}
      </span>
      <span className={cn("shrink-0", short && "hidden @[10rem]:inline")}>
        {time(start)}
      </span>
    </>
  )
}

function Row({ occurrence }: EventCalendarRenderEventProps) {
  return (
    <>
      <span className="w-18 shrink-0 text-muted-foreground tabular-nums">
        {time(occurrence.start)}
      </span>
      <span
        aria-hidden
        className="size-2 shrink-0 rounded-full"
        style={{ background: occurrence.event.color }}
      />
      <span className="truncate">{occurrence.event.title}</span>
    </>
  )
}

/** A week on wide screens, the same events as a list on narrow ones. */
export function CalendarDemo() {
  const [events, setEvents] = useState(initialEvents)

  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <EventCalendar
        events={events}
        onEventsChange={setEvents}
        onSelectSlot={({ start, end, allDay }) =>
          setEvents([
            ...events,
            {
              id: `event-${events.length + 1}`,
              title: "New event",
              start,
              end,
              allDay,
              color: COLORS.team,
            },
          ])
        }
        view="week"
        defaultDate={WEEK}
        viewSettings={{ weekends: false, nowIndicator: false }}
        timeZone="UTC"
        locale="en-US"
        weekStartsOn={1}
        scrollToHour={8}
        classNames={{
          timedChip: chip,
          timeGrid:
            "[--ec-slot-line-color:color-mix(in_oklab,var(--border)_70%,var(--card))]",
        }}
        renderEvent={Chip}
        renderAgendaEvent={Row}
        className="h-full"
      >
        <EventCalendarNav className="gap-1 px-4 py-3 @3xl:px-6">
          <EventCalendarTitle className="mr-2 text-lg tracking-tight" />
          <EventCalendarNavPrev />
          <EventCalendarNavNext />
          <ul className="ml-auto hidden gap-4 text-xs text-muted-foreground @2xl:flex">
            {LEGEND.map(({ kind, label }) => (
              <li key={kind} className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{ background: COLORS[kind] }}
                />
                {label}
              </li>
            ))}
          </ul>
        </EventCalendarNav>
        <EventCalendarContent>
          <EventCalendarWeekView
            dayStartHour={8}
            dayEndHour={17}
            showAllDay={false}
            style={{ "--ec-hour-height": "4.25rem" } as React.CSSProperties}
            className="hidden bg-card @2xl:flex"
          />
          <EventCalendarAgendaView className="bg-card @2xl:hidden" />
        </EventCalendarContent>
      </EventCalendar>
    </div>
  )
}
