"use client"

import { useMemo, useRef, useState } from "react"

import {
  Gantt,
  type GanttApi,
  type GanttDragIndicatorProps,
  type GanttRenderEventProps,
  type GanttSummaryProps,
} from "@/components/reui/gantt/gantt"
import type {
  GanttEvent,
  GanttProposedUpdate,
} from "@/components/reui/gantt/gantt-types"
import { GanttView } from "@/components/reui/gantt/gantt-view"
import { cn } from "@/lib/utils"

import {
  addDays,
  DAY,
  isoDay,
  KIND_IDS,
  KINDS,
  noon,
  reschedule,
  ROWS,
  span,
  toEntry,
  type Kind,
  type PlanEvent,
} from "./planner-data"
import { EventFace, Faces } from "./planner-event"
import {
  Marks,
  timelineScale,
  useHoldToDrag,
  useTravel,
} from "./planner-scroll"

/** Every kind and its lines fill the height, within what looks right. */
const LINES = KIND_IDS.length + KIND_IDS.flatMap((kind) => ROWS[kind]).length
const HEADER = 146
const rowHeight = (height: number) =>
  Math.min(3.5, Math.max(2.75, (height - HEADER) / LINES / 16))
const GAP = 0.3125
/** Shorter bars carry their name next to them. */
const NAME_INSIDE = 4.75

/** Our look for the timeline: the card shows through and months are headings. */
const VIEW = cn(
  "[&_[data-slot=gantt-timeline-header]]:bg-card [&_[data-slot=gantt-tree-header]]:bg-card",
  "[&_[data-slot$=scrollbar-rail]]:bg-card [&_[data-slot=scroll-area-viewport]]:overscroll-x-contain",
  "[&_[data-slot=gantt-axis-group]]:text-sm [&_[data-slot=gantt-axis-group]]:font-semibold [&_[data-slot=gantt-axis-group]]:text-foreground",
  "[&_[data-gantt-axis]>div>div]:justify-start [&_[data-gantt-axis]>div>div]:px-1 [&_[data-gantt-axis]>div>div]:text-[0.6875rem] [&_[data-gantt-axis]>div>div]:tabular-nums",
  // The view marks the real today. This shop lives on October 15.
  "[&_[data-today]]:bg-transparent [&_[data-today]]:font-normal [&_[data-today]]:text-muted-foreground [&_[data-today]>span]:bg-transparent [&_[data-today]>span]:px-0",
  // Kinds are bands across both panes.
  "[&_[data-gantt-row-static]]:bg-muted/50 [&_[data-slot=gantt-row-group]:has([aria-expanded])]:bg-muted/50",
  // One line of text per row, without the space for checkboxes and levels.
  "[&_[data-slot=gantt-tree-cell]]:px-2 [&_[data-slot=gantt-tree-cell]>div>span[aria-hidden]]:hidden",
  // Resizing shows the bar at its new length.
  "[&_[data-kind^=resize]]:bg-(--gantt-event-color)/50 [&_[data-kind^=resize]>span]:hidden [&_[data-slot=gantt-drag-ghost]]:rounded-md",
  // Appointments are too many to be named in their row.
  "[&_[data-gantt-row-static]_[data-slot=gantt-bar]:not([data-all-day])+[data-slot=gantt-bar-label]]:hidden"
)
const BAR_CLASS = cn(
  "overflow-visible rounded-md bg-transparent p-0 hover:bg-transparent data-selected:bg-transparent",
  "[&>[data-slot=gantt-bar-progress]]:hidden",
  "[&>[data-slot=gantt-resize-handle]>span]:h-3.5 [&>[data-slot=gantt-resize-handle]>span]:bg-background",
  // A finger scrolls the timeline. Holding a bar for a moment lifts it.
  "touch-pan-x touch-pan-y"
)

export function PlannerTimeline({
  events,
  hidden,
  date,
  width,
  height,
  onDateChange,
  onChange,
  onOpen,
}: {
  events: PlanEvent[]
  hidden: Kind[]
  date: string
  width: number
  height: number
  onDateChange: (date: string) => void
  onChange: (id: string, patch: Partial<PlanEvent>) => void
  onOpen: (id: string, anchor: HTMLElement) => void
}) {
  const api = useRef<GanttApi<PlanEvent>>(null)
  const [viewport, setViewport] = useState<HTMLElement | null>(null)
  const [folded, setFolded] = useState<string[]>([])
  const { tree, week, ahead } = timelineScale(width)
  const row = rowHeight(height)
  useTravel({ api, viewport, date, width, onDateChange })
  useHoldToDrag(viewport)

  const metrics = useMemo(
    () => ({
      laneHeight: row - 2 * GAP,
      ghostHeight: row - 2 * GAP,
      minRowHeight: row,
      rowPadding: GAP,
      autoLabelMin: NAME_INSIDE,
      unitWidths: { quarter: week / 16 },
    }),
    [week, row]
  )
  const resources = useMemo(
    () =>
      KIND_IDS.filter((kind) => !hidden.includes(kind)).map((kind) => ({
        id: kind,
        title: KINDS[kind].label,
        children: ROWS[kind],
      })),
    [hidden]
  )
  const bars = useMemo(
    () => events.flatMap((event) => toBar(event, folded)),
    [events, folded]
  )

  return (
    <Gantt<PlanEvent>
      apiRef={api}
      events={bars}
      resources={resources}
      scale="quarter"
      defaultDate={noon(addDays(date, ahead))}
      initialCenter="anchor"
      timeZone="UTC"
      locale="en-US"
      weekStartsOn={1}
      i18n={LABELS}
      metrics={metrics}
      treePanel={{
        width: tree,
        minWidth: tree,
        maxWidth: tree,
        nameColumnWidth: tree,
        resizable: false,
      }}
      timelineLines="both"
      barLabel="auto"
      nowIndicator={false}
      zoomControl={false}
      wheelZoom={false}
      rowCheckboxes={false}
      collapsedGroups={folded}
      onCollapsedGroupsChange={setFolded}
      classNames={{ view: VIEW, event: BAR_CLASS }}
      renderEvent={Bar}
      renderResourceLabel={({ resource, isGroup }) => (
        <span className={cn("truncate", isGroup && "font-semibold")}>
          {resource.title}
        </span>
      )}
      renderSummary={(summary) => (
        <Summary {...summary} folded={folded.includes(summary.resource.id)} />
      )}
      renderDragPreview={(drag) => (
        <Lifted {...drag} week={week} height={row - 2 * GAP} />
      )}
      onEventClick={({ eventId }, { currentTarget }) =>
        onOpen(eventId, currentTarget as HTMLElement)
      }
      onEventUpdate={(update) => {
        const event = events.find(({ id }) => id === update.event.id)
        if (event) onChange(event.id, reschedule(event, dayOnly(event, update)))
      }}
      className="min-h-0 flex-1"
    >
      <GanttView />
      <Marks onViewport={setViewport} />
    </Gantt>
  )
}

const LABELS = { labels: { resources: "Launch" } }

/** Milestones are points in time here. Appointments sit next to their kind. */
function toBar(event: PlanEvent, folded: string[]): GanttEvent<PlanEvent>[] {
  const row = event.row ?? event.kind
  if (folded.includes(row)) return []
  const noonOfDay = new Date(+event.start + DAY / 2)
  return [
    {
      ...toEntry(event),
      ...(event.milestone && { start: noonOfDay, end: noonOfDay }),
      resourceId: row,
      progress: event.progress,
      resizable: event.allDay && !event.milestone,
    },
  ]
}

/** This axis moves things by days, so an appointment keeps its time. */
function dayOnly(
  event: PlanEvent,
  update: GanttProposedUpdate<PlanEvent>
): GanttProposedUpdate<PlanEvent> {
  if (event.allDay && !event.milestone) return update
  const start = new Date(
    +noon(isoDay(update.start)) - DAY / 2 + (+event.start % DAY)
  )
  return {
    ...update,
    start,
    end: new Date(+start + (+event.end - +event.start)),
    allDay: event.allDay,
  }
}

function Bar({ occurrence }: GanttRenderEventProps<PlanEvent>) {
  const event = occurrence.event.data
  if (!event) return null
  if (event.milestone)
    return (
      <span
        data-plan-event={event.id}
        className="absolute top-1/2 left-1/2 size-5.5 -translate-1/2 rotate-45 rounded-[min(var(--radius-sm),0.25rem)] bg-foreground transition-transform in-[button:focus-visible]:ring-2 in-[button:focus-visible]:ring-ring in-[button:hover]:scale-115"
      />
    )
  if (!event.allDay)
    return (
      <span
        data-plan-event={event.id}
        className={cn(
          "absolute top-1/2 left-0 size-3 -translate-y-1/2 rounded-[min(var(--radius-sm),0.25rem)] transition-transform in-[button:focus-visible]:ring-2 in-[button:focus-visible]:ring-ring in-[button:hover]:scale-125",
          KINDS[event.kind].fill
        )}
      />
    )
  return <BarFace event={event} />
}

function BarFace({ event }: { event: PlanEvent }) {
  return (
    <EventFace
      event={event}
      className="@container items-center pr-1.5 pb-1 pl-2.5"
    >
      <span className="hidden min-w-0 flex-1 truncate @[3.7rem]:block">
        {event.title}
      </span>
      <Faces people={event.people} className="ml-auto hidden @[7rem]:flex" />
      {event.progress !== undefined && (
        <span className="absolute inset-x-2 bottom-0.75 h-0.75 overflow-hidden rounded-sm bg-current/25">
          <span
            className="block h-full origin-left bg-current"
            style={{ transform: `scaleX(${event.progress / 100})` }}
          />
        </span>
      )}
    </EventFace>
  )
}

function Summary({
  resource,
  progress,
  folded,
}: GanttSummaryProps & { folded: boolean }) {
  if (!folded) return null
  return (
    <div
      className={cn(
        "flex h-7 items-center overflow-hidden rounded-md px-2.5 text-xs font-medium",
        KINDS[resource.id as Kind].fill
      )}
    >
      <span className="truncate">{progress ?? 0}% done</span>
    </div>
  )
}

/** What hangs on the pointer while a bar moves. */
function Lifted({
  occurrence,
  start,
  end,
  week,
  height,
}: GanttDragIndicatorProps<PlanEvent> & { week: number; height: number }) {
  const event = occurrence.event.data
  if (!event) return null
  const day = { start, end: +end > +start ? end : new Date(+start + DAY) }
  return (
    <div style={{ height: `${height}rem` }}>
      {event.allDay && !event.milestone && (
        <span
          className="relative block h-full rounded-md"
          style={{ width: ((+end - +start) / DAY / 7) * week }}
        >
          <BarFace event={event} />
        </span>
      )}
      <span className="absolute bottom-full left-0 mb-1 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background tabular-nums">
        {span({ ...day, allDay: true })}
      </span>
    </div>
  )
}
