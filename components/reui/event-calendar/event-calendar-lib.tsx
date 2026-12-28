import { expandRecurrence } from "@/components/reui/event-calendar/event-calendar-recurrence"
import type {
  CalendarEvent,
  CalendarView,
  EventCalendarDateRange,
  EventCalendarOccurrence,
  EventCalendarOffDaysConfig,
  EventCalendarResource,
  EventCalendarSegment,
} from "@/components/reui/event-calendar/event-calendar-types"
import {
  addDays as addIsoDays,
  addMonths as addIsoMonths,
  dateFormatter,
  daysBetween,
  startOfMonth as startOfIsoMonth,
  startOfWeek as startOfIsoWeek,
} from "@ui-sdk/core/date"

type WeekStartsOn = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** Packing-effective minimum in minutes so tiny events do not stack invisibly. */
const MIN_PACK_SLOT = 30

const DAY_MS = 86_400_000

/**
 * Locale of every formatted string when the calendar sets none. Fixed rather
 * than the runtime default, so the server render and the first client render
 * print the same text.
 */
const DEFAULT_LOCALE = "en-US"

const wallFormats = new Map<string, Intl.DateTimeFormat>()

/**
 * The wall clock an instant shows in a time zone (the host zone when none),
 * as the UTC timestamp of those fields, so UTC getters read it back.
 */
function wallTime(time: number, timeZone?: string): number {
  if (!timeZone || Number.isNaN(time)) {
    const local = new Date(time)
    return Date.UTC(
      local.getFullYear(),
      local.getMonth(),
      local.getDate(),
      local.getHours(),
      local.getMinutes(),
      local.getSeconds(),
      local.getMilliseconds()
    )
  }
  let format = wallFormats.get(timeZone)
  if (!format) {
    format = new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
    wallFormats.set(timeZone, format)
  }
  const field = {} as Record<Intl.DateTimeFormatPartTypes, number>
  for (const part of format.formatToParts(time)) {
    field[part.type] = Number(part.value)
  }
  return Date.UTC(
    field.year,
    field.month - 1,
    field.day,
    field.hour,
    field.minute,
    field.second,
    ((time % 1000) + 1000) % 1000
  )
}

/**
 * The instant a wall clock (as wallTime encodes it) names in a time zone. A
 * time a fall-back repeats resolves to its first instant, and a time a
 * spring-forward skips moves forward by the gap, as native Date does.
 */
function zonedInstant(wall: number, timeZone?: string): number {
  if (!timeZone || Number.isNaN(wall)) {
    const at = new Date(wall)
    return new Date(
      at.getUTCFullYear(),
      at.getUTCMonth(),
      at.getUTCDate(),
      at.getUTCHours(),
      at.getUTCMinutes(),
      at.getUTCSeconds(),
      at.getUTCMilliseconds()
    ).getTime()
  }
  // The offsets a day either side bracket any transition near this wall time
  const offsetAt = (time: number) => wallTime(time, timeZone) - time
  const before = wall - offsetAt(wall - DAY_MS)
  if (wallTime(before, timeZone) === wall) return before
  const after = wall - offsetAt(wall + DAY_MS)
  return wallTime(after, timeZone) === wall ? after : before
}

/**
 * An instant read on a time zone's wall clock: the local getters and setters
 * work in `timeZone`, everything else is the plain Date. toISOString prints
 * the zone offset ("2026-03-08T00:00:00.000-05:00").
 */
class ZonedDate extends Date {
  readonly timeZone: string
  private wallFor = NaN
  private wall = new Date(NaN)

  constructor(time: number, timeZone: string) {
    super(time)
    this.timeZone = timeZone
  }

  /** The wall clock in UTC fields, recomputed only after the instant moved. */
  private fields(): Date {
    const time = this.getTime()
    if (time !== this.wallFor) {
      this.wallFor = time
      this.wall = new Date(wallTime(time, this.timeZone))
    }
    return this.wall
  }

  private setWall(edit: (wall: Date) => number): number {
    const wall = new Date(this.fields())
    edit(wall)
    return this.setTime(zonedInstant(wall.getTime(), this.timeZone))
  }

  getFullYear() {
    return this.fields().getUTCFullYear()
  }
  getMonth() {
    return this.fields().getUTCMonth()
  }
  getDate() {
    return this.fields().getUTCDate()
  }
  getDay() {
    return this.fields().getUTCDay()
  }
  getHours() {
    return this.fields().getUTCHours()
  }
  getMinutes() {
    return this.fields().getUTCMinutes()
  }
  getSeconds() {
    return this.fields().getUTCSeconds()
  }
  getMilliseconds() {
    return this.fields().getUTCMilliseconds()
  }
  setFullYear(...values: Parameters<Date["setFullYear"]>) {
    return this.setWall((wall) => wall.setUTCFullYear(...values))
  }
  setMonth(...values: Parameters<Date["setMonth"]>) {
    return this.setWall((wall) => wall.setUTCMonth(...values))
  }
  setDate(...values: Parameters<Date["setDate"]>) {
    return this.setWall((wall) => wall.setUTCDate(...values))
  }
  setHours(...values: Parameters<Date["setHours"]>) {
    return this.setWall((wall) => wall.setUTCHours(...values))
  }
  setMinutes(...values: Parameters<Date["setMinutes"]>) {
    return this.setWall((wall) => wall.setUTCMinutes(...values))
  }
  setSeconds(...values: Parameters<Date["setSeconds"]>) {
    return this.setWall((wall) => wall.setUTCSeconds(...values))
  }
  setMilliseconds(...values: Parameters<Date["setMilliseconds"]>) {
    return this.setWall((wall) => wall.setUTCMilliseconds(...values))
  }

  getTimezoneOffset() {
    return Math.trunc((this.getTime() - this.fields().getTime()) / 60_000) || 0
  }

  toISOString() {
    const offset = this.getTimezoneOffset()
    const pad = (value: number) => String(value).padStart(2, "0")
    const hours = pad(Math.floor(Math.abs(offset) / 60))
    const minutes = pad(Math.abs(offset) % 60)
    const sign = offset > 0 ? "-" : "+"
    return `${this.fields().toISOString().slice(0, -1)}${sign}${hours}:${minutes}`
  }

  toLocaleString(
    locales?: Intl.LocalesArgument,
    options?: Intl.DateTimeFormatOptions
  ) {
    return super.toLocaleString(locales, this.inZone(options))
  }
  toLocaleDateString(
    locales?: Intl.LocalesArgument,
    options?: Intl.DateTimeFormatOptions
  ) {
    return super.toLocaleDateString(locales, this.inZone(options))
  }
  toLocaleTimeString(
    locales?: Intl.LocalesArgument,
    options?: Intl.DateTimeFormatOptions
  ) {
    return super.toLocaleTimeString(locales, this.inZone(options))
  }

  private inZone(options?: Intl.DateTimeFormatOptions) {
    return { ...options, timeZone: options?.timeZone || this.timeZone }
  }
}

/** The zone a date reads its wall clock in: its own, else the host's. */
function zoneOf(date: Date): string | undefined {
  const zone = (date as Date & { timeZone?: unknown }).timeZone
  return typeof zone === "string" ? zone : undefined
}

function inFrame(time: number, timeZone: string | undefined): Date {
  return timeZone ? new ZonedDate(time, timeZone) : new Date(time)
}

const isoDay = (wall: number) => new Date(wall).toISOString().slice(0, 10)

/**
 * Moves a date to another day of its own frame through an ISO-date step,
 * keeping the time of day or snapping to midnight.
 */
function moveDay(
  date: Date,
  move: (day: string) => string,
  keepTime: boolean
): Date {
  const zone = zoneOf(date)
  const wall = wallTime(date.getTime(), zone)
  if (Number.isNaN(wall)) return inFrame(NaN, zone)
  const time = keepTime ? wall - Math.floor(wall / DAY_MS) * DAY_MS : 0
  const day = Date.parse(move(isoDay(wall)))
  return inFrame(zonedInstant(day + time, zone), zone)
}

/** Whole wall-clock days later, same time of day, in the date's own frame. */
function addDays(date: Date, amount: number): Date {
  return amount
    ? moveDay(date, (day) => addIsoDays(day, amount), true)
    : inFrame(date.getTime(), zoneOf(date))
}

/** Calendar months later, clamped to the month end, same time of day. */
function addMonths(date: Date, amount: number): Date {
  return amount
    ? moveDay(date, (day) => addIsoMonths(day, amount), true)
    : inFrame(date.getTime(), zoneOf(date))
}

const addWeeks = (date: Date, amount: number) => addDays(date, amount * 7)

const addYears = (date: Date, amount: number) => addMonths(date, amount * 12)

/** Absolute minutes later, in the date's own frame. */
function addMinutes(date: Date, amount: number): Date {
  return inFrame(date.getTime() + amount * 60_000, zoneOf(date))
}

function addMilliseconds(date: Date, amount: number): Date {
  return inFrame(date.getTime() + amount, zoneOf(date))
}

const startOfDay = (date: Date) => moveDay(date, (day) => day, false)

const startOfWeek = (date: Date, weekStartsOn: WeekStartsOn) =>
  moveDay(date, (day) => startOfIsoWeek(day, weekStartsOn), false)

const startOfMonth = (date: Date) => moveDay(date, startOfIsoMonth, false)

/** Calendar days between the two dates, both read in the first one's frame. */
function differenceInCalendarDays(later: Date, earlier: Date): number {
  const zone = zoneOf(later)
  return daysBetween(
    isoDay(wallTime(earlier.getTime(), zone)),
    isoDay(wallTime(later.getTime(), zone))
  )
}

/** Whole elapsed minutes, truncated toward zero. */
function differenceInMinutes(later: Date, earlier: Date): number {
  return Math.trunc((later.getTime() - earlier.getTime()) / 60_000) || 0
}

/**
 * Formats a date on its own frame's wall clock with Intl options. Narrow and
 * thin spaces become plain ones, so "1:05 PM" reads like typed text.
 */
function formatZoned(
  date: Date,
  options: Intl.DateTimeFormatOptions,
  locale?: string
): string {
  return dateFormatter(locale ?? DEFAULT_LOCALE, options)
    .format(wallTime(date.getTime(), zoneOf(date)))
    .replace(/[\u2009\u202F]/g, " ")
}

/**
 * Weekday first, then the other fields, as two Intl calls: "Wed 15" where a
 * single en-US call prints "15 Wed".
 */
function formatWeekdayFirst(
  date: Date,
  options: Intl.DateTimeFormatOptions,
  locale?: string
): string {
  const { weekday, ...rest } = options
  if (!weekday || Object.keys(rest).length === 0) {
    return formatZoned(date, options, locale)
  }
  return `${formatZoned(date, { weekday }, locale)} ${formatZoned(date, rest, locale)}`
}

const ORDINAL_SUFFIX: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: "st",
  two: "nd",
  few: "rd",
}

/** English ordinal rules per locale, null for every other language. */
const ordinalRules = new Map<string, Intl.PluralRules | null>()

/**
 * A day's accessible name. English gives the day number its ordinal suffix
 * ("July 15th"); other languages keep the plain number.
 */
function formatDayLabel(
  date: Date,
  options: Intl.DateTimeFormatOptions,
  locale = DEFAULT_LOCALE
): string {
  if (!ordinalRules.has(locale)) {
    const rules = new Intl.PluralRules(locale, { type: "ordinal" })
    const english =
      new Intl.Locale(rules.resolvedOptions().locale).language === "en"
    ordinalRules.set(locale, english ? rules : null)
  }
  const rules = ordinalRules.get(locale)
  if (!rules) return formatZoned(date, options, locale)
  return dateFormatter(locale, options)
    .formatToParts(wallTime(date.getTime(), zoneOf(date)))
    .map(({ type, value }) =>
      type === "day"
        ? value + (ORDINAL_SUFFIX[rules.select(Number(value))] ?? "th")
        : value
    )
    .join("")
    .replace(/[\u2009\u202F]/g, " ")
}

/**
 * Regions whose week 1 is the first week holding 4 days of the new year
 * (CLDR weekData minDays); everywhere else week 1 holds January 1. Intl
 * dropped minimalDays from week info, so the table stays.
 */
const FOUR_DAY_FIRST_WEEK = new Set(
  "AD AN AT AX BE BG CH CZ DE DK EE ES FI FJ FO FR GB GF GG GI GP GR HU IE IM IS IT JE LI LT LU MC MQ NL NO PL PT RE RU SE SJ SK SM VA".split(
    " "
  )
)

function minimalDays(locale: string): number {
  try {
    const region = new Intl.Locale(locale).maximize().region ?? ""
    return FOUR_DAY_FIRST_WEEK.has(region) ? 4 : 1
  } catch {
    return 1
  }
}

/** Locale week number of the day the date falls on in its own frame. */
function getWeek(
  date: Date,
  options: { locale?: string; weekStartsOn: WeekStartsOn }
): number {
  const firstDays = minimalDays(options.locale ?? DEFAULT_LOCALE)
  const dayNumber = Math.floor(wallTime(date.getTime(), zoneOf(date)) / DAY_MS)
  // Day 0 (1970-01-01) was a Thursday
  const weekOf = (day: number) =>
    day - ((((day + 4 - options.weekStartsOn) % 7) + 7) % 7)
  const firstWeek = (year: number) =>
    weekOf(Math.floor(Date.UTC(year, 0, firstDays) / DAY_MS))
  const year = new Date(dayNumber * DAY_MS).getUTCFullYear()
  const week = weekOf(dayNumber)
  const start =
    [firstWeek(year + 1), firstWeek(year)].find((first) => week >= first) ??
    firstWeek(year - 1)
  return Math.round((week - start) / 7) + 1
}

/** The instant re-expressed in the display time zone (a ZonedDate). */
function toZoned(date: Date, timeZone: string): ZonedDate {
  return new ZonedDate(date.getTime(), timeZone)
}

/** Zoned midnight of the day containing the instant. */
function zonedStartOfDay(date: Date, timeZone: string): Date {
  return startOfDay(toZoned(date, timeZone))
}

/**
 * Stable per-day key in the display time zone, or in the date's own frame
 * when no zone is given.
 */
function getDayKey(
  date: Date,
  timeZone: string | undefined = zoneOf(date)
): string {
  return isoDay(wallTime(date.getTime(), timeZone))
}

/**
 * When the day after `day` starts. A day on from a day's own start is not always
 * it: where the clocks change at midnight, that day starts at 1:00.
 */
function zonedNextDay(day: Date, timeZone: string): Date {
  return zonedStartOfDay(addDays(toZoned(day, timeZone), 1), timeZone)
}

/** Day length in minutes; 1380/1500 on DST transition days - never assume 1440. */
function getDayTotalMinutes(dayStart: Date, timeZone: string): number {
  return differenceInMinutes(zonedNextDay(dayStart, timeZone), dayStart)
}

/**
 * What the clock shows at `date`, in minutes from the midnight that opens
 * `day`; the next midnight is 1440, however long the day really lasts. The time
 * grid is laid out on this clock: its rows and labels are the same seven days a
 * week, so an event placed by the minutes gone since midnight stands an hour
 * off them on the day the clocks change.
 */
function getClockMinutes(date: Date, day: Date, timeZone: string): number {
  const at = toZoned(date, timeZone)
  const from = toZoned(day, timeZone)
  return (
    (Date.UTC(
      at.getFullYear(),
      at.getMonth(),
      at.getDate(),
      at.getHours(),
      at.getMinutes()
    ) -
      Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) /
    60000
  )
}

/**
 * The way back: when `day`'s clock shows `minutes`. A time it shows twice (the
 * hour a fall-back repeats) is the one on `near`'s side of the change, the
 * first unless told otherwise; a time it never shows (the hour a spring-forward
 * skips) comes as long after the gap as it is into it.
 */
function dateAtClockMinutes(
  day: Date,
  minutes: number,
  timeZone: string,
  near: Date = addDays(day, -1)
): Date {
  const read = (date: Date) => getClockMinutes(date, day, timeZone)
  const from = toZoned(
    new Date(Math.floor(near.getTime() / 60000) * 60000),
    timeZone
  )
  const guess = addMinutes(from, minutes - read(from))
  // off by the change where one lies between the two
  const shifted = addMinutes(guess, minutes - read(guess))
  return read(shifted) === minutes || shifted > guess ? shifted : guess
}

/**
 * The rows from `start` to `end`: between the two times the clock shows. An
 * event of the hour a fall-back repeats can end at or before the time it began;
 * it takes as many as it really lasts.
 */
function getClockWindow(
  start: Date,
  end: Date,
  day: Date,
  timeZone: string
): [from: number, to: number] {
  const from = getClockMinutes(start, day, timeZone)
  const to = getClockMinutes(end, day, timeZone)
  return [from, to > from ? to : from + differenceInMinutes(end, start)]
}

/**
 * The slot between two of `day`'s clock times. Both ends of one in the hour a
 * spring-forward skips come after the gap, where it keeps its length.
 */
function getClockSlot(
  day: Date,
  from: number,
  to: number,
  timeZone: string
): { start: Date; end: Date } {
  const start = dateAtClockMinutes(day, from, timeZone)
  const end = dateAtClockMinutes(day, to, timeZone)
  return { start, end: end > start ? end : addMinutes(start, to - from) }
}

function snapMinutes(minutes: number, snap: number): number {
  return Math.round(minutes / snap) * snap
}

interface ViewRangeOptions {
  timeZone: string
  weekStartsOn: WeekStartsOn
  dayCount: number
  agendaDayCount: number
  fixedWeeks: boolean
}

interface ViewDateRanges {
  visibleRange: EventCalendarDateRange
  activeRange: EventCalendarDateRange
}

function getViewDateRange(
  view: CalendarView,
  date: Date,
  opts: ViewRangeOptions
): ViewDateRanges {
  const { timeZone, weekStartsOn, dayCount, agendaDayCount, fixedWeeks } = opts
  const zoned = toZoned(date, timeZone)
  // a day that starts at 1:00 (see zonedNextDay) would end the range at 1:00
  // too, an hour into a day the view does not show
  const daysOn = (day: Date, count: number) => startOfDay(addDays(day, count))

  if (view === "month") {
    const activeStart = startOfMonth(zoned)
    const activeEnd = startOfMonth(addMonths(zoned, 1))
    const visibleStart = startOfWeek(activeStart, weekStartsOn)
    const visibleEnd = fixedWeeks
      ? daysOn(visibleStart, 42)
      : daysOn(startOfWeek(addDays(activeEnd, -1), weekStartsOn), 7)
    return {
      activeRange: { start: activeStart, end: activeEnd },
      visibleRange: { start: visibleStart, end: visibleEnd },
    }
  }

  if (view === "week") {
    const start = startOfWeek(zoned, weekStartsOn)
    const range = { start, end: daysOn(start, 7) }
    return { activeRange: range, visibleRange: range }
  }

  if (view === "day" || view === "resource") {
    const start = startOfDay(zoned)
    const range = { start, end: daysOn(start, 1) }
    return { activeRange: range, visibleRange: range }
  }

  if (view === "days") {
    const start = startOfDay(zoned)
    const range = { start, end: daysOn(start, Math.max(1, dayCount)) }
    return { activeRange: range, visibleRange: range }
  }

  // agenda
  const start = startOfDay(zoned)
  const range = { start, end: daysOn(start, Math.max(1, agendaDayCount)) }
  return { activeRange: range, visibleRange: range }
}

/** Day of month of the last day of the month containing the zoned date. */
function lastDayOfZonedMonth(date: Date): number {
  return addDays(startOfMonth(addMonths(date, 1)), -1).getDate()
}

/** The anchor date stepped one period forward or backward for the view. */
function stepDate(
  view: CalendarView,
  date: Date,
  direction: 1 | -1,
  opts: Pick<ViewRangeOptions, "timeZone" | "dayCount" | "agendaDayCount">
): Date {
  const zoned = toZoned(date, opts.timeZone)
  if (view === "month") {
    const stepped = addMonths(zoned, direction)
    // addMonths clamps the day down into a shorter month and never restores
    // it, so next-then-prev from the 31st would leave the anchor on the 28th.
    // Sticking a month end to the target month's end keeps stepping
    // invertible, which matters because the anchor is what day and week view
    // open on after a month navigation.
    if (zoned.getDate() !== lastDayOfZonedMonth(zoned)) return stepped
    return addDays(stepped, lastDayOfZonedMonth(stepped) - stepped.getDate())
  }
  if (view === "week") return addWeeks(zoned, direction)
  if (view === "day" || view === "resource") return addDays(zoned, direction)
  if (view === "days")
    return addDays(zoned, direction * Math.max(1, opts.dayCount))
  return addDays(zoned, direction * Math.max(1, opts.agendaDayCount))
}

function rangesIntersect(
  a: EventCalendarDateRange,
  b: EventCalendarDateRange
): boolean {
  return a.start < b.end && a.end > b.start
}

function eventsOverlap(
  a: { start: Date; end: Date },
  b: { start: Date; end: Date }
): boolean {
  return a.start < b.end && a.end > b.start
}

/**
 * The one canonical multi-day segmentation. Splits an occurrence into per-day
 * segments clamped to the range. Rules (unit-tested in M1): exclusive end - an
 * event ending exactly at zoned midnight emits NO segment for that day;
 * zero-duration events emit one min-height segment; allDay occurrences walk
 * the same absolute instants as timed ones and only drop startMin/endMin, so
 * their bounds have to already BE display-zone midnights (see
 * CalendarEvent.allDay) or the bar paints on the wrong days.
 */
function segmentOccurrence<TData>(
  occurrence: EventCalendarOccurrence<TData>,
  range: EventCalendarDateRange,
  timeZone: string
): EventCalendarSegment<TData>[] {
  const occStart = occurrence.start
  const occEnd = occurrence.end
  const isZeroLength = occEnd.getTime() === occStart.getTime()

  const clampStart = occStart > range.start ? occStart : range.start
  const clampEnd = occEnd < range.end ? occEnd : range.end
  if (clampEnd < clampStart) return []
  if (clampEnd.getTime() === clampStart.getTime() && !isZeroLength) return []

  const segments: EventCalendarSegment<TData>[] = []
  let cursor = zonedStartOfDay(clampStart, timeZone)

  while (cursor < clampEnd || (isZeroLength && segments.length === 0)) {
    const next = zonedNextDay(cursor, timeZone)
    const segStart = clampStart > cursor ? clampStart : cursor
    const segEnd = clampEnd < next ? clampEnd : next

    const emptySeg = segEnd.getTime() <= segStart.getTime()
    if (!emptySeg || isZeroLength) {
      const isStart = segStart.getTime() === occStart.getTime()
      const isEnd = segEnd.getTime() === occEnd.getTime()
      const rows = occurrence.allDay
        ? undefined
        : getClockWindow(segStart, segEnd, cursor, timeZone)
      segments.push({
        occurrence,
        day: cursor,
        isStart,
        isEnd,
        continuesBefore: !isStart,
        continuesAfter: !isEnd,
        startMin: rows?.[0],
        endMin: rows && Math.min(rows[1], 1440),
      })
    }
    if (isZeroLength) break
    cursor = next
  }

  return segments
}

/** True when the occurrence should render as a bar (all-day row / month lanes). */
function isBarOccurrence(
  occurrence: EventCalendarOccurrence,
  timeZone?: string
): boolean {
  return occurrence.allDay || spansMultipleDays(occurrence, timeZone)
}

function spansMultipleDays(
  occ: { start: Date; end: Date },
  timeZone?: string
): boolean {
  // An event ending exactly at the next midnight is still single-day
  // (exclusive end), so compare against a strictly-later instant. The
  // yardstick is the length of the day the event starts on, never a flat 24h:
  // a fall-back day is 25h long, and a 00:00-to-00:00 shift on it is still one
  // calendar day that belongs in the hour track, not in the all-day row.
  // Without a display zone the dates answer in their own frame (a zoned date)
  // or in the host zone.
  const dayStart = startOfDay(
    timeZone ? toZoned(occ.start, timeZone) : occ.start
  )
  const nextDayStart = startOfDay(addDays(dayStart, 1))
  return (
    occ.end.getTime() - occ.start.getTime() >
    nextDayStart.getTime() - dayStart.getTime()
  )
}

/**
 * Google-style overlap packing for one day's timed segments.
 * Mutates column/columnCount/columnSpan on the segments, in place.
 * z resolution happens at render: event.zIndex verbatim, else 10 + column.
 */
function packTimedSegments<TData>(
  segments: EventCalendarSegment<TData>[]
): void {
  if (segments.length === 0) return

  type Working = {
    seg: EventCalendarSegment<TData>
    startMin: number
    effEnd: number
  }

  const items: Working[] = segments
    .map((seg) => {
      const startMin = seg.startMin ?? 0
      const endMin = seg.endMin ?? startMin
      return {
        seg,
        startMin,
        effEnd: Math.max(endMin, startMin + MIN_PACK_SLOT),
      }
    })
    .sort(
      (a, b) =>
        a.startMin - b.startMin ||
        b.effEnd - b.startMin - (a.effEnd - a.startMin) ||
        a.seg.occurrence.key.localeCompare(b.seg.occurrence.key)
    )

  // Sweep into connected clusters
  const clusters: Working[][] = []
  let current: Working[] = []
  let clusterEnd = -Infinity
  for (const item of items) {
    if (item.startMin >= clusterEnd) {
      current = []
      clusters.push(current)
      clusterEnd = -Infinity
    }
    current.push(item)
    clusterEnd = Math.max(clusterEnd, item.effEnd)
  }

  for (const cluster of clusters) {
    // Greedy column assignment
    const colEnds: number[] = []
    const byColumn = new Map<number, Working[]>()
    for (const item of cluster) {
      let col = colEnds.findIndex((end) => end <= item.startMin)
      if (col === -1) {
        col = colEnds.length
        colEnds.push(0)
      }
      colEnds[col] = item.effEnd
      item.seg.column = col
      const bucket = byColumn.get(col) ?? []
      bucket.push(item)
      byColumn.set(col, bucket)
    }
    const columnCount = colEnds.length

    // Partial-overlap expansion: widen rightward into free columns
    for (const item of cluster) {
      let span = 1
      const col = item.seg.column ?? 0
      while (col + span < columnCount) {
        const occupants = byColumn.get(col + span) ?? []
        const blocked = occupants.some(
          (o) => o.startMin < item.effEnd && o.effEnd > item.startMin
        )
        if (blocked) break
        span++
      }
      item.seg.columnCount = columnCount
      item.seg.columnSpan = span
    }
  }
}

/**
 * Greedy lane packing for bar segments within one week row (7 columns).
 * Mutates lane/rowIndex/colStart/colSpan on the segments, in place.
 */
/**
 * Build the laned month-row bars for one week: consecutive-day segments of
 * the same occurrence merge into ONE bar (colStart -> colSpan) stacked into
 * lanes. Returns NEW segment objects - the shared per-day segments (also
 * rendered by the all-day rows and day cells) must stay pristine: mutating
 * their isEnd/continues flags gave the first-day chip a whole-bar shape and
 * a bogus end resize handle in the week all-day row, where dragging it
 * collapsed the event to a single day.
 */
function packWeekRowLanes<TData>(
  segments: EventCalendarSegment<TData>[],
  rowIndex: number,
  rowStart: Date,
  timeZone: string
): EventCalendarSegment<TData>[] {
  type Bar = {
    seg: EventCalendarSegment<TData>
    colStart: number
    colSpan: number
    isStart: boolean
    isEnd: boolean
    lane: number
  }

  const bars: Bar[] = segments.map((seg) => {
    const dayIndex = Math.round(
      (zonedStartOfDay(seg.day, timeZone).getTime() -
        zonedStartOfDay(rowStart, timeZone).getTime()) /
        (24 * 60 * 60 * 1000)
    )
    return {
      seg,
      colStart: Math.max(0, Math.min(6, dayIndex)),
      colSpan: 1,
      isStart: seg.isStart,
      isEnd: seg.isEnd,
      lane: 0,
    }
  })

  // Merge consecutive-day segments of the same occurrence into one bar per row
  const merged = new Map<string, Bar>()
  for (const bar of bars) {
    const key = bar.seg.occurrence.key
    const existing = merged.get(key)
    if (existing) {
      const start = Math.min(existing.colStart, bar.colStart)
      const end = Math.max(
        existing.colStart + existing.colSpan,
        bar.colStart + bar.colSpan
      )
      existing.colStart = start
      existing.colSpan = end - start
      existing.isStart = existing.isStart || bar.isStart
      existing.isEnd = existing.isEnd || bar.isEnd
    } else {
      merged.set(key, bar)
    }
  }

  const rowBars = Array.from(merged.values()).sort(
    (a, b) =>
      a.colStart - b.colStart ||
      b.colSpan - a.colSpan ||
      a.seg.occurrence.key.localeCompare(b.seg.occurrence.key)
  )

  const lanes: boolean[][] = []
  for (const bar of rowBars) {
    let lane = 0
    for (;;) {
      lanes[lane] ??= new Array(7).fill(false)
      const row = lanes[lane]!
      let free = true
      for (let c = bar.colStart; c < bar.colStart + bar.colSpan; c++) {
        if (row[c]) {
          free = false
          break
        }
      }
      if (free) break
      lane++
    }
    for (let c = bar.colStart; c < bar.colStart + bar.colSpan; c++) {
      lanes[lane]![c] = true
    }
    bar.lane = lane
  }

  return rowBars.map((bar) => ({
    ...bar.seg,
    isStart: bar.isStart,
    isEnd: bar.isEnd,
    continuesBefore: !bar.isStart,
    continuesAfter: !bar.isEnd,
    lane: bar.lane,
    rowIndex,
    colStart: bar.colStart,
    colSpan: bar.colSpan,
  }))
}

interface EventCalendarDayBucket<TData = unknown> {
  allDay: EventCalendarSegment<TData>[]
  timed: EventCalendarSegment<TData>[]
}

interface EventCalendarWeekRow<TData = unknown> {
  rowIndex: number
  rowStart: Date
  /** Laned bar segments (one per occurrence per row). */
  bars: EventCalendarSegment<TData>[]
}

interface EventCalendarIndex<TData = unknown> {
  occurrences: EventCalendarOccurrence<TData>[]
  byDay: Map<string, EventCalendarDayBucket<TData>>
  weekRows: EventCalendarWeekRow<TData>[]
}

interface BuildIndexOptions<TData> {
  timeZone: string
  weekStartsOn: WeekStartsOn
  eventOrder?: (
    a: EventCalendarOccurrence<TData>,
    b: EventCalendarOccurrence<TData>
  ) => number
  getOccurrences?: (
    event: CalendarEvent<TData>,
    range: EventCalendarDateRange,
    ctx: { timeZone: string }
  ) => Array<{ start: Date; end: Date }> | null
}

function defaultEventOrder(
  a: EventCalendarOccurrence,
  b: EventCalendarOccurrence
): number {
  return (
    a.start.getTime() - b.start.getTime() ||
    b.end.getTime() -
      b.start.getTime() -
      (a.end.getTime() - a.start.getTime()) ||
    a.key.localeCompare(b.key)
  )
}

function buildEventIndex<TData>(
  events: CalendarEvent<TData>[],
  visibleRange: EventCalendarDateRange,
  opts: BuildIndexOptions<TData>
): EventCalendarIndex<TData> {
  const { timeZone, weekStartsOn } = opts
  const order = opts.eventOrder ?? defaultEventOrder

  // RECURRENCE-ID override replacement: an event carrying recurringEventId +
  // originalStart is an edited single occurrence of that series. The parent's
  // expansion drops the replaced instant; the override renders as its own
  // occurrence through the normal path below.
  const overrideTimes = new Map<string, Set<number>>()
  for (const event of events) {
    if (!event.recurringEventId || !event.originalStart) continue
    let times = overrideTimes.get(event.recurringEventId)
    if (!times) overrideTimes.set(event.recurringEventId, (times = new Set()))
    times.add(event.originalStart.getTime())
  }

  const occurrences: EventCalendarOccurrence<TData>[] = []
  for (const event of events) {
    const replaced = overrideTimes.get(event.id)
    const custom = opts.getOccurrences?.(event, visibleRange, { timeZone })
    if (custom) {
      custom.forEach((occ, i) => {
        if (replaced?.has(occ.start.getTime())) return
        if (!rangesIntersect({ start: occ.start, end: occ.end }, visibleRange))
          return
        occurrences.push({
          key: `${event.id}::${occ.start.toISOString()}`,
          eventId: event.id,
          event,
          start: occ.start,
          end: occ.end,
          allDay: event.allDay ?? false,
          isRecurring: true,
          recurrenceIndex: i,
        })
      })
      continue
    }
    const expanded = expandRecurrence(event, visibleRange, { timeZone })
    occurrences.push(
      ...(replaced
        ? expanded.filter((occ) => !replaced.has(occ.start.getTime()))
        : expanded)
    )
  }
  occurrences.sort(order)

  const byDay = new Map<string, EventCalendarDayBucket<TData>>()
  const barSegmentsByRow = new Map<number, EventCalendarSegment<TData>[]>()
  const firstRowStart = startOfWeek(
    toZoned(visibleRange.start, timeZone),
    weekStartsOn
  )

  for (const occurrence of occurrences) {
    const segments = segmentOccurrence(occurrence, visibleRange, timeZone)
    const bar = isBarOccurrence(occurrence, timeZone)
    for (const seg of segments) {
      const key = getDayKey(seg.day, timeZone)
      let bucket = byDay.get(key)
      if (!bucket) {
        bucket = { allDay: [], timed: [] }
        byDay.set(key, bucket)
      }
      if (bar) {
        bucket.allDay.push(seg)
        // calendar-day math, not a fixed 168h divisor: DST transition weeks
        // are 167/169h long and the fixed divisor mis-buckets every later
        // Sunday one row early (which then clamps into the wrong column)
        const rowIndex = Math.floor(
          differenceInCalendarDays(toZoned(seg.day, timeZone), firstRowStart) /
            7
        )
        const rowBucket = barSegmentsByRow.get(rowIndex) ?? []
        rowBucket.push(seg)
        barSegmentsByRow.set(rowIndex, rowBucket)
      } else {
        bucket.timed.push(seg)
      }
    }
  }

  for (const bucket of byDay.values()) {
    packTimedSegments(bucket.timed)
  }

  const weekRows: EventCalendarWeekRow<TData>[] = []
  for (const [rowIndex, segs] of barSegmentsByRow) {
    const rowStart = addWeeks(firstRowStart, rowIndex)
    weekRows.push({
      rowIndex,
      rowStart,
      bars: packWeekRowLanes(segs, rowIndex, rowStart, timeZone),
    })
  }
  weekRows.sort((a, b) => a.rowIndex - b.rowIndex)

  return { occurrences, byDay, weekRows }
}

/** Cache key for index memoization; cheap string compare. */
function getRangeKey(range: EventCalendarDateRange): string {
  return `${range.start.getTime()}-${range.end.getTime()}`
}

/** Depth-first flatten of the resource tree (parents included). */
function flattenResources(
  resources: EventCalendarResource[],
  depth = 0
): Array<{ resource: EventCalendarResource; depth: number }> {
  const rows: Array<{ resource: EventCalendarResource; depth: number }> = []
  for (const resource of resources) {
    rows.push({ resource, depth })
    if (resource.children?.length) {
      rows.push(...flattenResources(resource.children, depth + 1))
    }
  }
  return rows
}

const DEFAULT_WEEKEND_DAYS = [0, 6]

/**
 * Resolves whether a day is an off day (non-working) in the display zone.
 * Callers pass the calendar's own weekendDays so the shading cannot contradict
 * the weekend the rest of the calendar renders; an explicit offDays.weekendDays
 * still wins over it.
 */
function resolveOffDay(
  day: Date,
  timeZone: string,
  config: boolean | EventCalendarOffDaysConfig | undefined,
  defaultWeekendDays?: number[]
): boolean {
  if (!config) return false
  const resolved: EventCalendarOffDaysConfig = config === true ? {} : config
  const weekendDays =
    resolved.weekendDays ?? defaultWeekendDays ?? DEFAULT_WEEKEND_DAYS
  const zoned = toZoned(day, timeZone)
  if (weekendDays.includes(zoned.getDay())) return true
  if (resolved.dates?.length) {
    const key = getDayKey(day, timeZone)
    if (resolved.dates.some((date) => getDayKey(date, timeZone) === key)) {
      return true
    }
  }
  return resolved.isOffDay?.(day) ?? false
}

export {
  addDays,
  addMilliseconds,
  addMinutes,
  addMonths,
  addWeeks,
  addYears,
  buildEventIndex,
  dateAtClockMinutes,
  DEFAULT_LOCALE,
  defaultEventOrder,
  differenceInCalendarDays,
  differenceInMinutes,
  eventsOverlap,
  flattenResources,
  formatDayLabel,
  formatWeekdayFirst,
  formatZoned,
  getClockMinutes,
  getClockSlot,
  getClockWindow,
  getDayKey,
  getDayTotalMinutes,
  getRangeKey,
  getViewDateRange,
  getWeek,
  isBarOccurrence,
  MIN_PACK_SLOT,
  packTimedSegments,
  packWeekRowLanes,
  rangesIntersect,
  resolveOffDay,
  segmentOccurrence,
  snapMinutes,
  spansMultipleDays,
  stepDate,
  toZoned,
  ZonedDate,
  zonedInstant,
  zonedNextDay,
  zonedStartOfDay,
}
export type {
  BuildIndexOptions,
  EventCalendarDayBucket,
  EventCalendarIndex,
  EventCalendarWeekRow,
  ViewDateRanges,
  ViewRangeOptions,
  WeekStartsOn,
}