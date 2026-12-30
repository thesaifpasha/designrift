import {
  formatGanttDate,
  toZoned,
} from "@/components/reui/gantt/gantt-lib"
import type {
  GanttDateRange,
  GanttScale,
} from "@/components/reui/gantt/gantt-types"

interface GanttI18nConfig {
  labels: {
    today: string
    previous: string
    next: string
    addEvent: string
    /** "Add task" hint at the foot of the tree. */
    addTask: string
    allDay: string
    loading: string
    event: string
    events: (count: number) => string
    week: (weekNumber: number) => string
    resources: string
    goToDate: string
    /** Hover hint over empty row space, click-only create. */
    scheduleHint: string
    /** Same hint where dragCreate is on and a drag paints a range. */
    scheduleHintDrag: string
    reorder: string
    /** Scale switcher label ("Timeline scale"). */
    selectView: string
    zoomIn: string
    zoomOut: string
    /** Aria-label of the tree/timeline splitter. */
    resizePanel: string
    /** Aria-label of the off-screen bar chips. */
    jumpToBar: (title: string) => string
    /** Read to screen readers as part of the bar label. */
    progress: (percent: number) => string
    /** Live duration readout on the resize indicator. */
    durationDays: (days: number) => string
    /** Appended to the bar aria-label when its segment is clipped by the range. */
    continues: string
    /** Names the planned (baseline) range in the bar tooltip and aria-label. */
    planned: (rangeLabel: string) => string
    /** Read to screen readers on a zero-duration (milestone) bar. */
    milestone: string
    scales: {
      day: string
      week: string
      month: string
      quarter: string
      year: string
    }
  }
  /** Intl.DateTimeFormat options, applied with the gantt `locale`. */
  formats: {
    monthTitle: Intl.DateTimeFormatOptions
    dayTitle: Intl.DateTimeFormatOptions
    timeGutter: Intl.DateTimeFormatOptions
    eventTime: Intl.DateTimeFormatOptions
  }
  functions: {
    formatTitle: (
      scale: GanttScale,
      ctx: {
        date: Date
        activeRange: GanttDateRange
        visibleRange: GanttDateRange
        /** BCP 47 tag, e.g. "de"; undefined = en-US. */
        locale?: string
      }
    ) => string
    formatEventTime: (
      start: Date,
      end: Date,
      allDay: boolean,
      locale?: string
    ) => string
    formatDayRange: (range: GanttDateRange, locale?: string) => string
    /** Composes the bar's screen-reader label from its localized parts. */
    formatEventAriaLabel: (parts: {
      title: string
      timeLabel: string
      /** Localized milestone clause, from `labels.milestone`. */
      milestoneLabel?: string
      rowTitle?: string
      progressLabel?: string
      /** Localized planned-range clause, from `labels.planned`. */
      plannedLabel?: string
      continues: boolean
    }) => string
  }
}

const DEFAULT_LABELS: GanttI18nConfig["labels"] = {
  today: "Today",
  previous: "Previous",
  next: "Next",
  addEvent: "Add event",
  addTask: "Add task",
  allDay: "All day",
  loading: "Loading events",
  event: "event",
  events: (count) => (count === 1 ? "1 event" : `${count} events`),
  week: (weekNumber) => `W${weekNumber}`,
  resources: "Resources",
  goToDate: "Go to date",
  scheduleHint: "Click to add a schedule",
  scheduleHintDrag: "Click or drag to add a schedule",
  reorder: "Reorder",
  selectView: "Select view",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  resizePanel: "Resize panel",
  jumpToBar: (title) => `Scroll to "${title}"`,
  progress: (percent) => `${percent}% complete`,
  durationDays: (days) => (days === 1 ? "1 day" : `${days} days`),
  continues: "continues",
  planned: (rangeLabel) => `Planned ${rangeLabel}`,
  milestone: "milestone",
  scales: {
    day: "Day",
    week: "Week",
    month: "Month",
    quarter: "Quarter",
    year: "Year",
  },
}

const DEFAULT_FORMATS: GanttI18nConfig["formats"] = {
  // "July 2026"
  monthTitle: { month: "long", year: "numeric" },
  // "Wednesday, July 15, 2026"
  dayTitle: { weekday: "long", month: "long", day: "numeric", year: "numeric" },
  // "1 PM"
  timeGutter: { hour: "numeric" },
  // "1:00 PM"
  eventTime: { hour: "numeric", minute: "2-digit" },
}

// The fixed label shapes the default formatters compose ("Jul 15",
// "Jul 15, 2026", "July 12"); en-US renders them like the old patterns.
const MONTH_DAY: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }
const MONTH_DAY_YEAR: Intl.DateTimeFormatOptions = {
  month: "short",
  day: "numeric",
  year: "numeric",
}
const LONG_MONTH_DAY: Intl.DateTimeFormatOptions = {
  month: "long",
  day: "numeric",
}
const DAY: Intl.DateTimeFormatOptions = { day: "numeric" }
const YEAR: Intl.DateTimeFormatOptions = { year: "numeric" }

/**
 * One ms before `date` in the same zone: an exclusive end steps back onto
 * its last day, and a zoned date stays zoned (a plain Date would read the
 * machine's zone and flip the label near midnight).
 */
function lastInstant(date: Date): Date {
  const { timeZone } = date as Date & { timeZone?: string }
  const before = new Date(date.getTime() - 1)
  return timeZone ? toZoned(before, timeZone) : before
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()

/**
 * Default formatting functions BOUND to a config's labels/formats, so that
 * `formats` overrides flow into the default renderers (a consumer overriding
 * formats.eventTime without replacing formatEventTime still sees it applied).
 */
function makeDefaultGanttFunctions(
  cfg: Pick<GanttI18nConfig, "labels" | "formats">
): GanttI18nConfig["functions"] {
  return {
    formatTitle: (scale, { date, activeRange, locale }) => {
      const fmt = (value: Date, options: Intl.DateTimeFormatOptions) =>
        formatGanttDate(value, locale, options)
      if (scale === "day") {
        return fmt(date, cfg.formats.dayTitle)
      }
      if (scale === "month") {
        return fmt(date, cfg.formats.monthTitle)
      }
      if (scale === "quarter") {
        // Intl has no quarter field: "Q3 2026"
        return `Q${Math.floor(date.getMonth() / 3) + 1} ${fmt(date, YEAR)}`
      }
      if (scale === "year") {
        return fmt(date, YEAR)
      }
      // week: smart range label, last day is activeRange.end - 1ms, kept in
      // the range's zone (see lastInstant)
      const rangeEnd = lastInstant(activeRange.end)
      const start = activeRange.start
      const sameYear = start.getFullYear() === rangeEnd.getFullYear()
      if (sameYear && start.getMonth() === rangeEnd.getMonth()) {
        return `${fmt(start, LONG_MONTH_DAY)} - ${fmt(rangeEnd, DAY)}, ${fmt(rangeEnd, YEAR)}`
      }
      if (sameYear) {
        return `${fmt(start, MONTH_DAY)} - ${fmt(rangeEnd, MONTH_DAY_YEAR)}`
      }
      return `${fmt(start, MONTH_DAY_YEAR)} - ${fmt(rangeEnd, MONTH_DAY_YEAR)}`
    },
    formatEventTime: (start, end, allDay, locale) => {
      const fmt = (value: Date, options: Intl.DateTimeFormatOptions) =>
        formatGanttDate(value, locale, options)
      const withDate = { ...MONTH_DAY, ...cfg.formats.eventTime }
      if (end.getTime() === start.getTime()) {
        // a milestone is an instant, not a range - "9:00 AM - 9:00 AM" reads
        // like a data bug
        return allDay ? fmt(start, MONTH_DAY_YEAR) : fmt(start, withDate)
      }
      // Ends are exclusive midnights, so the last shown day is end - 1ms,
      // kept in the caller's zone; a degenerate span collapses to the start.
      const last =
        end.getTime() - 1 >= start.getTime() ? lastInstant(end) : start
      if (allDay) {
        // a gantt bar is a DATE RANGE: show it, never a bare "All day"
        if (sameDay(start, last)) return fmt(start, MONTH_DAY_YEAR)
        if (start.getFullYear() === last.getFullYear()) {
          return `${fmt(start, MONTH_DAY)} - ${fmt(last, MONTH_DAY_YEAR)}`
        }
        return `${fmt(start, MONTH_DAY_YEAR)} - ${fmt(last, MONTH_DAY_YEAR)}`
      }
      // Multi-day timed events carry the date on both sides. Compare calendar
      // days off the last rendered instant (end is exclusive, so a 14:00 to
      // midnight bar still ends on the start day). Elapsed ms would miss an
      // exactly-24h bar and a DST day that only runs 23 hours.
      if (!sameDay(start, last)) {
        return `${fmt(start, withDate)} - ${fmt(end, withDate)}`
      }
      const time = cfg.formats.eventTime
      return `${fmt(start, time)} - ${fmt(end, time)}`
    },
    formatDayRange: (range, locale) =>
      `${formatGanttDate(range.start, locale, MONTH_DAY)} - ${formatGanttDate(lastInstant(range.end), locale, MONTH_DAY)}`,
    formatEventAriaLabel: ({
      title,
      timeLabel,
      milestoneLabel,
      rowTitle,
      progressLabel,
      plannedLabel,
      continues,
    }) =>
      [
        title,
        timeLabel,
        milestoneLabel,
        rowTitle,
        progressLabel,
        plannedLabel,
        continues ? cfg.labels.continues : undefined,
      ]
        .filter(Boolean)
        .join(", "),
  }
}

const DEFAULT_GANTT_I18N: GanttI18nConfig = {
  labels: DEFAULT_LABELS,
  formats: DEFAULT_FORMATS,
  functions: makeDefaultGanttFunctions({
    labels: DEFAULT_LABELS,
    formats: DEFAULT_FORMATS,
  }),
}

/** Deep-partial override shape: replace individual keys, never sections. */
interface GanttI18nOverrides {
  labels?: Partial<Omit<GanttI18nConfig["labels"], "scales">> & {
    scales?: Partial<GanttI18nConfig["labels"]["scales"]>
  }
  formats?: Partial<GanttI18nConfig["formats"]>
  functions?: Partial<GanttI18nConfig["functions"]>
}

/**
 * Shallow merge per nested object, matching the filters.tsx i18n contract:
 * a partial override replaces individual keys, never whole sections. Default
 * functions are re-bound to the MERGED labels/formats so a `formats` (or
 * `labels.continues`) override reaches the default renderers; explicit
 * `functions` overrides still win.
 */
function mergeGanttI18n(overrides?: GanttI18nOverrides): GanttI18nConfig {
  if (!overrides) return DEFAULT_GANTT_I18N
  const labels = {
    ...DEFAULT_LABELS,
    ...overrides.labels,
    // nested section: replace individual scale names, never the whole set
    scales: {
      ...DEFAULT_LABELS.scales,
      ...overrides.labels?.scales,
    },
  }
  const formats = { ...DEFAULT_FORMATS, ...overrides.formats }
  return {
    labels,
    formats,
    functions: {
      ...makeDefaultGanttFunctions({ labels, formats }),
      ...overrides.functions,
    },
  }
}

export { DEFAULT_GANTT_I18N, mergeGanttI18n }
export type { GanttI18nConfig, GanttI18nOverrides }