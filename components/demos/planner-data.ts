import type {
  CalendarEvent,
  EventCalendarProposedUpdate,
} from "@/components/reui/event-calendar/event-calendar-types"
import type { GanttProposedUpdate } from "@/components/reui/gantt/gantt-types"

import { data, type EventKind } from "./data"
import { shortDate, time } from "./format"

export type Kind = "product" | "studio" | "shop" | "marketing" | "shipping"
export type PlannerView = "timeline" | "month" | "week"

/** One entry of the plan. Every view reads and changes the same list. */
export type PlanEvent = {
  id: string
  title: string
  kind: Kind
  start: Date
  /** Exclusive: a day in October ends at midnight of the next one. */
  end: Date
  allDay: boolean
  weekly?: boolean
  milestone?: boolean
  /** The line of the timeline it is on. Without one it sits next to its kind. */
  row?: string
  progress?: number
  /** Initials from the team. */
  people: string[]
  product?: string
}

export const HOUR = 3_600_000
export const DAY = 24 * HOUR
const WEEK = 7 * DAY
/** What an added event is called until it gets a name. */
export const NEW_TITLE = "New event"
/** The shop's clock stands still, so every number stays true. */
export const NOW = Date.parse(`${data.today}T09:20:00Z`)

/*
 * chart-4 with the page's text and chart-5 with the page itself aren't in
 * lib/engine/tokens.ts, but they stay above 5:1 in every preset and mode.
 * `fill` belongs on a child of the button it fills.
 */
export const KINDS: Record<
  Kind,
  { label: string; color: string; fill: string }
> = {
  product: {
    label: "Product",
    color: "var(--primary)",
    fill: "bg-primary text-primary-foreground in-[button:hover]:bg-primary-hover",
  },
  studio: {
    label: "Studio",
    color: "var(--warning)",
    fill: "bg-warning text-warning-foreground in-[button:hover]:bg-warning/85",
  },
  shop: {
    label: "Shop",
    color: "var(--chart-5)",
    fill: "bg-chart-5 text-background in-[button:hover]:bg-chart-5/90",
  },
  marketing: {
    label: "Marketing",
    color: "var(--chart-4)",
    fill: "bg-chart-4 text-foreground in-[button:hover]:bg-chart-4/80",
  },
  shipping: {
    label: "Shipping",
    color: "var(--success)",
    fill: "bg-success text-success-foreground in-[button:hover]:bg-success/85",
  },
}
export const KIND_IDS = Object.keys(KINDS) as Kind[]

/** The lines of the timeline, by kind. */
export const ROWS: Record<Kind, { id: string; title: string }[]> = {
  product: [
    { id: "ceramics", title: "Ceramics" },
    { id: "lamps", title: "Lamps" },
  ],
  studio: [
    { id: "photos", title: "Photos" },
    { id: "film", title: "Film" },
  ],
  shop: [
    { id: "website", title: "Website" },
    { id: "texts", title: "Texts" },
  ],
  marketing: [
    { id: "catalog", title: "Catalog" },
    { id: "email", title: "Email" },
  ],
  shipping: [
    { id: "boxes", title: "Boxes" },
    { id: "packers", title: "Packers" },
  ],
}

const midnight = (day: string) => new Date(`${day}T00:00:00Z`)

/** `last` is the last day of work, as people write it. */
function task(
  row: string,
  title: string,
  first: string,
  last: string,
  progress: number,
  people: string[],
  product?: string
): PlanEvent {
  const kind = KIND_IDS.find((id) => ROWS[id].some((line) => line.id === row))
  return {
    id: `task-${title}`,
    title,
    kind: kind ?? "product",
    row,
    start: midnight(first),
    end: new Date(+midnight(last) + DAY),
    allDay: true,
    progress,
    people,
    product,
  }
}

function milestone(row: string, title: string, day: string): PlanEvent {
  return {
    ...task(row, title, day, day, 0, ["CR"]),
    progress: undefined,
    milestone: true,
  }
}

const TASKS = [
  task(
    "ceramics",
    "Glaze tests",
    "2026-09-22",
    "2026-10-02",
    100,
    ["DR"],
    "Stoneware mug"
  ),
  task(
    "ceramics",
    "Fire the first batch",
    "2026-10-05",
    "2026-10-23",
    55,
    ["DR", "CR"],
    "Speckled serving platter"
  ),
  task(
    "lamps",
    "Lamp samples",
    "2026-10-16",
    "2026-10-28",
    0,
    ["DR", "GN"],
    "Paper globe lamp"
  ),
  task(
    "photos",
    "Photo shoots",
    "2026-09-30",
    "2026-10-13",
    100,
    ["DH"],
    "Brass reading lamp"
  ),
  task(
    "photos",
    "Retouching",
    "2026-10-14",
    "2026-10-27",
    15,
    ["DH"],
    "Glazed bud vase"
  ),
  task(
    "film",
    "Launch film",
    "2026-10-21",
    "2026-11-06",
    0,
    ["DH", "NT"],
    "Beeswax candles, pair"
  ),
  task(
    "website",
    "Collection page",
    "2026-10-06",
    "2026-10-28",
    45,
    ["RV", "CR"],
    "Linen duvet cover"
  ),
  task("website", "Test orders", "2026-10-30", "2026-11-06", 0, ["RV"]),
  task(
    "texts",
    "Write 14 product texts",
    "2026-10-19",
    "2026-11-04",
    0,
    ["RV"],
    "Wool throw"
  ),
  task(
    "catalog",
    "Holiday catalog",
    "2026-09-28",
    "2026-10-20",
    80,
    ["NT", "DH"],
    "Ribbed pasta bowl"
  ),
  task("email", "Newsletters", "2026-10-15", "2026-11-09", 10, ["NT"]),
  task("boxes", "Order new boxes", "2026-09-24", "2026-10-08", 100, ["GN"]),
  task("boxes", "Pack preorders", "2026-10-29", "2026-11-11", 0, ["CA", "DB"]),
  task("packers", "Train the new packer", "2026-10-14", "2026-10-30", 10, [
    "CA",
  ]),
  milestone("lamps", "Range is final", "2026-10-30"),
  milestone("photos", "Photos done", "2026-10-29"),
  milestone("website", "Launch day", "2026-11-10"),
]

const KIND_OF: Record<EventKind, Kind> = {
  team: "shop",
  studio: "studio",
  buying: "product",
  stock: "product",
  marketing: "marketing",
  shipping: "shipping",
  problem: "shipping",
}
const PEOPLE_OF: Record<EventKind, string[]> = {
  team: ["CR"],
  studio: ["DH"],
  buying: ["DR"],
  stock: ["GN"],
  marketing: ["NT"],
  shipping: ["CA"],
  problem: ["RV", "CA"],
}
const PRODUCT_OF: Record<string, string> = {
  "event-2": "Brass reading lamp",
  "event-3": "Linen napkins, set of 4",
  "event-5": "Stoneware mug",
  "event-7": "Beeswax candles, pair",
  "event-8": "Ribbed pasta bowl",
  "event-12": "Wool throw",
  "event-13": "Glazed bud vase",
  "event-14": "Paper globe lamp",
}

/** What repeats every week started before the collection did. */
const EARLIER = 3 * WEEK

export const PLAN: PlanEvent[] = [
  ...TASKS,
  ...data.events.map(({ id, title, kind, weekly, start, end }) => ({
    id,
    title,
    kind: KIND_OF[kind],
    start: new Date(Date.parse(start) - (weekly ? EARLIER : 0)),
    end: new Date(Date.parse(end) - (weekly ? EARLIER : 0)),
    allDay: false,
    weekly,
    people: PEOPLE_OF[kind],
    product: PRODUCT_OF[id],
  })),
]

/** The shape both the timeline and the calendar take. */
export function toEntry(event: PlanEvent): CalendarEvent<PlanEvent> {
  const { id, title, start, end, allDay, kind } = event
  return {
    id,
    title,
    start,
    end,
    allDay,
    color: KINDS[kind].color,
    recurrence: event.weekly ? { freq: "weekly" } : undefined,
    resizable: !event.milestone,
    data: event,
  }
}

type Update =
  GanttProposedUpdate<PlanEvent> | EventCalendarProposedUpdate<PlanEvent>

/** The new times of an event. Moving one week of a series moves all of it. */
export function reschedule(
  event: PlanEvent,
  { occurrence, start, end, allDay }: Update
): Partial<PlanEvent> {
  const from =
    event.weekly && occurrence
      ? +event.start + (+start - +occurrence.start)
      : +start
  return {
    start: new Date(from),
    end: new Date(from + (+end - +start)),
    allDay,
  }
}

export type Moment = { key: string; event: PlanEvent; start: Date; end: Date }

function shifted(event: PlanEvent, weeks: number): Moment {
  const start = new Date(+event.start + weeks * WEEK)
  const end = new Date(+event.end + weeks * WEEK)
  return { key: `${event.id}@${+start}`, event, start, end }
}
const byStart = (a: Moment, b: Moment) => +a.start - +b.start

/** Appointments that haven't begun, the next one first. */
export function upcoming(events: PlanEvent[]): Moment[] {
  return events
    .filter((event) => !event.allDay)
    .map((event) =>
      shifted(
        event,
        event.weekly ? Math.max(0, Math.ceil((NOW - +event.start) / WEEK)) : 0
      )
    )
    .filter(({ start }) => +start >= NOW)
    .sort(byStart)
}

/** The appointments of one day, morning first. */
export function momentsOn(events: PlanEvent[], day: string): Moment[] {
  return events
    .filter((event) => !event.allDay)
    .map((event) => {
      const weeks = (+midnight(day) - +midnight(isoDay(event.start))) / WEEK
      return shifted(
        event,
        event.weekly && Number.isInteger(weeks) && weeks > 0 ? weeks : 0
      )
    })
    .filter(({ start }) => isoDay(start) === day)
    .sort(byStart)
}

export const isoDay = (date: Date) => date.toISOString().slice(0, 10)
/** Noon, so no rounding ends up on the day before. */
export const noon = (day: string) => new Date(`${day}T12:00:00Z`)
export const addDays = (day: string, days: number) =>
  isoDay(new Date(+noon(day) + days * DAY))

const weekdayDate = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

/** Today, Tomorrow or Mon, Oct 19 */
export function dayName(date: Date) {
  const day = isoDay(date)
  if (day === data.today) return "Today"
  if (day === addDays(data.today, 1)) return "Tomorrow"
  return weekdayDate.format(date)
}

/** Oct 14 to Oct 27, or 10:00 AM to 11:30 AM */
export function span({
  start,
  end,
  allDay,
}: Pick<PlanEvent, "start" | "end" | "allDay">) {
  if (!allDay) return `${time(start)} to ${time(end)}`
  const last = isoDay(new Date(+end - 1))
  const first = isoDay(start)
  return first === last
    ? weekdayDate.format(start)
    : `${shortDate(first)} to ${shortDate(last)}`
}

const NAMES = new Map(data.team.map(({ initials, name }) => [initials, name]))
export const fullName = (initials: string) => NAMES.get(initials) ?? initials
export const firstName = (initials: string) => fullName(initials).split(" ")[0]
