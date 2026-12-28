/* One locale and one time zone, so the server and the browser agree. */

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})
const cents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})
const compactDollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
})
const numbers = new Intl.NumberFormat("en-US")
const change = new Intl.NumberFormat("en-US", {
  style: "percent",
  signDisplay: "exceptZero",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const monthDay = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
})

const clock = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
})

/** $1,240 */
export const money = (value: number) => dollars.format(value)
/** $112.71 */
export const exactMoney = (value: number) => cents.format(value)
/** $1.2K */
export const shortMoney = (value: number) => compactDollars.format(value)
/** 1,240 */
export const count = (value: number) => numbers.format(value)
/** +8.4% */
export const growth = (now: number, before: number) =>
  change.format(now / before - 1)
/** 9:30 AM */
export const time = (date: Date) => clock.format(date)
/** Oct 15 */
export const shortDate = (iso: string) => monthDay.format(new Date(iso))
