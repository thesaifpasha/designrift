import {
  addMilliseconds,
  DEFAULT_LOCALE,
  formatZoned,
  getDayKey,
} from "@/components/reui/event-calendar/event-calendar-lib"
import type {
  CalendarView,
  EventCalendarDateRange,
} from "@/components/reui/event-calendar/event-calendar-types"
import { formatDateRange } from "@ui-sdk/core/date"

type DateFormat = Intl.DateTimeFormatOptions

interface EventCalendarI18nConfig {
  labels: {
    today: string
    previous: string
    next: string
    addEvent: string
    allDay: string
    more: (count: number) => string
    noEvents: string
    loading: string
    event: string
    events: (count: number) => string
    selectView: string
    week: (weekNumber: number) => string
    resources: string
    goToDate: string
    /** Cursor hint while a drag/resize hovers a rejected position. */
    dropNotAllowed: string
    /** Aria-label suffix on chip segments that continue past the cell. */
    continues: string
    /** Agenda label for the first day of a multi-day event. */
    timeFrom: (time: string) => string
    /** Agenda label for the last day of a multi-day event. */
    timeUntil: (time: string) => string
    /** View-switcher shortcut hint characters, per view. */
    viewShortcuts: Record<CalendarView, string>
    /** Aria-label of the agenda day collapse/expand toggle. */
    toggleDayEvents: (count: number, expanded: boolean) => string
    /** Aria-label of the agenda event details toggle. */
    eventDetails: (title: string) => string
    /** Compact "+N" overflow (agenda summary dot stack). */
    moreCompact: (count: number) => string
    /** Joins a bounded from-to time span. */
    timeRange: (from: string, to: string) => string
  }
  viewNames: {
    month: string
    week: string
    day: string
    days: (count: number) => string
    agenda: string
    resource: string
  }
  /** Intl.DateTimeFormat options, applied with the calendar `locale`. */
  formats: {
    monthTitle: DateFormat
    /** Undefined = smart cross-month range via functions.formatTitle. */
    weekTitle?: DateFormat
    dayTitle: DateFormat
    /** Undefined = smart range label via functions.formatTitle. */
    agendaTitle?: DateFormat
    monthDayHeader: DateFormat
    /** Narrow variant used by the month view below the compact breakpoint. */
    monthDayHeaderNarrow: DateFormat
    /** Weekday printed first, then the other fields ("Wed 15"). */
    timeGridDayHeader: DateFormat
    agendaDayHeader: DateFormat
    /** Agenda date-gutter day number. */
    agendaDayNumber: DateFormat
    /** Agenda date-gutter weekday label. */
    agendaWeekday: DateFormat
    /** "+N more" popover day header. */
    moreDayHeader: DateFormat
    /** Month cell aria-label date; English adds the day's ordinal ("15th"). */
    monthCellAriaLabel: DateFormat
    /** Time-grid day column aria-label date; English adds the ordinal too. */
    dayAria: DateFormat
    /** Undefined = the resource view title falls back to dayTitle. */
    resourceTitle?: DateFormat
    timeGutter: DateFormat
    /** Sub-hour gutter labels (interval below 60 minutes). */
    timeGutterMinute: DateFormat
    eventTime: DateFormat
    monthCellDay: DateFormat
  }
  functions: {
    formatTitle: (
      view: CalendarView,
      ctx: {
        date: Date
        activeRange: EventCalendarDateRange
        visibleRange: EventCalendarDateRange
        /** BCP 47 tag, e.g. "de". */
        locale?: string
      }
    ) => string
    formatEventTime: (
      start: Date,
      end: Date,
      allDay: boolean,
      /** The calendar `locale`; trailing so a 3-arg override still fits. */
      opts?: { locale?: string }
    ) => string
    formatDayRange: (
      range: EventCalendarDateRange,
      opts?: { locale?: string }
    ) => string
    /** Chip native tooltip text; return undefined to drop the attribute. */
    formatEventLabel?: (title: string, timeLabel: string) => string | undefined
    /** Chip aria-label composition. */
    formatEventAriaLabel?: (
      title: string,
      timeLabel: string,
      continues: boolean
    ) => string
  }
}

const DEFAULT_LABELS: EventCalendarI18nConfig["labels"] = {
  today: "Today",
  previous: "Previous",
  next: "Next",
  addEvent: "Add event",
  allDay: "All day",
  more: (count) => `+${count} more`,
  noEvents: "No events",
  loading: "Loading events",
  event: "event",
  events: (count) => (count === 1 ? "1 event" : `${count} events`),
  selectView: "Select view",
  week: (weekNumber) => `W${weekNumber}`,
  resources: "Resources",
  goToDate: "Go to date",
  dropNotAllowed: "Can't place here",
  continues: "continues",
  timeFrom: (time) => `From ${time}`,
  timeUntil: (time) => `Until ${time}`,
  viewShortcuts: {
    month: "M",
    week: "W",
    day: "D",
    days: "5",
    agenda: "A",
    resource: "G",
  },
  toggleDayEvents: (count) => (count === 1 ? "1 event" : `${count} events`),
  eventDetails: (title) => title,
  moreCompact: (count) => `+${count}`,
  timeRange: (from, to) => `${from} - ${to}`,
}

const DEFAULT_VIEW_NAMES: EventCalendarI18nConfig["viewNames"] = {
  month: "Month",
  week: "Week",
  day: "Day",
  days: (count) => (count === 1 ? "1 day" : `${count} days`),
  agenda: "Agenda",
  resource: "Time Grid",
}

const DEFAULT_FORMATS: EventCalendarI18nConfig["formats"] = {
  monthTitle: { month: "long", year: "numeric" },
  weekTitle: undefined,
  dayTitle: { weekday: "long", month: "long", day: "numeric", year: "numeric" },
  agendaTitle: undefined,
  monthDayHeader: { weekday: "short" },
  monthDayHeaderNarrow: { weekday: "narrow" },
  timeGridDayHeader: { weekday: "short", day: "numeric" },
  agendaDayHeader: { weekday: "long", month: "long", day: "numeric" },
  agendaDayNumber: { day: "numeric" },
  agendaWeekday: { weekday: "short" },
  moreDayHeader: { weekday: "long", month: "long", day: "numeric" },
  monthCellAriaLabel: {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  },
  dayAria: { weekday: "long", month: "long", day: "numeric", year: "numeric" },
  resourceTitle: undefined,
  timeGutter: { hour: "numeric" },
  timeGutterMinute: { hour: "numeric", minute: "2-digit" },
  eventTime: { hour: "numeric", minute: "2-digit" },
  monthCellDay: { day: "numeric" },
}

const SHORT_DAY: DateFormat = { month: "short", day: "numeric" }

/**
 * Default formatting functions BOUND to a config's labels/formats, so that
 * `formats` overrides flow into the default renderers (a consumer overriding
 * formats.monthTitle without replacing formatTitle still sees it applied).
 */
function makeDefaultFunctions(
  cfg: Pick<EventCalendarI18nConfig, "labels" | "formats">
): EventCalendarI18nConfig["functions"] {
  return {
    formatTitle: (view, { date, activeRange, locale }) => {
      if (view === "month") {
        return formatZoned(date, cfg.formats.monthTitle, locale)
      }
      if (view === "resource") {
        return formatZoned(
          date,
          cfg.formats.resourceTitle ?? cfg.formats.dayTitle,
          locale
        )
      }
      if (view === "day") {
        return formatZoned(date, cfg.formats.dayTitle, locale)
      }
      if (view === "week" && cfg.formats.weekTitle) {
        return formatZoned(date, cfg.formats.weekTitle, locale)
      }
      if (view === "agenda" && cfg.formats.agendaTitle) {
        return formatZoned(date, cfg.formats.agendaTitle, locale)
      }
      // week / days / agenda: smart range label, last day is activeRange.end - 1ms.
      // addMilliseconds keeps the zoned date type (a plain new Date(ms)
      // would flip the label to the machine zone near midnight)
      const first = getDayKey(activeRange.start)
      const last = getDayKey(addMilliseconds(activeRange.end, -1))
      // Intl collapses the shared month and year ("July 12 - 18, 2026"); its
      // en dash separator becomes the hyphen the other labels use
      return formatDateRange(first, last, locale ?? DEFAULT_LOCALE, {
        month: first.slice(0, 7) === last.slice(0, 7) ? "long" : "short",
        day: "numeric",
        year: "numeric",
      }).replace(/\s*[\u2013\u2014]\s*/g, " - ")
    },
    formatEventTime: (start, end, allDay, opts) => {
      if (allDay) return cfg.labels.allDay
      const fmt = cfg.formats.eventTime
      const locale = opts?.locale
      // Multi-day timed events carry the date on both sides. Compare calendar
      // days off the last rendered instant (end is exclusive, so a 14:00 to
      // midnight event still ends on the start day). Elapsed ms would miss an
      // exactly-24h event and a DST day that only runs 23 hours.
      const lastInstant =
        end.getTime() - 1 >= start.getTime() ? addMilliseconds(end, -1) : start
      if (getDayKey(start) !== getDayKey(lastInstant)) {
        const dated = { ...SHORT_DAY, ...fmt }
        return `${formatZoned(start, dated, locale)} - ${formatZoned(end, dated, locale)}`
      }
      return `${formatZoned(start, fmt, locale)} - ${formatZoned(end, fmt, locale)}`
    },
    formatDayRange: (range, opts) => {
      // addMilliseconds keeps the zoned date type, same reason as formatTitle
      const rangeEnd = addMilliseconds(range.end, -1)
      return `${formatZoned(range.start, SHORT_DAY, opts?.locale)} - ${formatZoned(rangeEnd, SHORT_DAY, opts?.locale)}`
    },
  }
}

const DEFAULT_EVENT_CALENDAR_I18N: EventCalendarI18nConfig = {
  labels: DEFAULT_LABELS,
  viewNames: DEFAULT_VIEW_NAMES,
  formats: DEFAULT_FORMATS,
  functions: makeDefaultFunctions({
    labels: DEFAULT_LABELS,
    formats: DEFAULT_FORMATS,
  }),
}

/**
 * One level deeper than `Partial`, because the merge below is per nested
 * section: overriding a single label must not force a consumer to restate the
 * other 22. Unknown keys are still rejected by the excess property check.
 */
type EventCalendarI18nOverrides = {
  [K in keyof EventCalendarI18nConfig]?: Partial<EventCalendarI18nConfig[K]>
}

/**
 * Shallow merge per nested object, matching the filters.tsx i18n contract:
 * a partial override replaces individual keys, never whole sections. Default
 * functions are re-bound to the MERGED labels/formats; explicit `functions`
 * overrides still win.
 */
function mergeEventCalendarI18n(
  overrides?: EventCalendarI18nOverrides
): EventCalendarI18nConfig {
  if (!overrides) return DEFAULT_EVENT_CALENDAR_I18N
  const labels = { ...DEFAULT_LABELS, ...overrides.labels }
  const viewNames = { ...DEFAULT_VIEW_NAMES, ...overrides.viewNames }
  const formats = { ...DEFAULT_FORMATS, ...overrides.formats }
  return {
    labels,
    viewNames,
    formats,
    functions: {
      ...makeDefaultFunctions({ labels, formats }),
      ...overrides.functions,
    },
  }
}

export { DEFAULT_EVENT_CALENDAR_I18N, mergeEventCalendarI18n }
export type { EventCalendarI18nConfig, EventCalendarI18nOverrides }