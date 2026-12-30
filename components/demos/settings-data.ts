import { data } from "./data"
import { time } from "./format"
import type { SectionId } from "./settings-sections"

/* ---------------------------------- Shop --------------------------------- */

export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const
export type Day = (typeof DAYS)[number]
export const DAY_NAMES: Record<Day, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
}
/** October 15, 2026 is a Thursday. */
export const TODAY: Day = "thu"

export type Hours = { open: boolean; from: string; to: string }
export type Mark = "hill" | "fern" | "house" | "sun" | "letter"
export type Ground = "primary" | "highlight" | "invert" | "secondary" | "tint"
export type Currency = "USD" | "EUR" | "GBP"

export type Shop = {
  name: string
  mark: Mark
  ground: Ground
  street: string
  city: string
  state: string
  zip: string
  email: string
  currency: Currency
  hours: Record<Day, Hours>
}

export const GROUNDS: Record<Ground, { label: string; className: string }> = {
  primary: {
    label: "Main color",
    className: "bg-primary text-primary-foreground",
  },
  highlight: {
    label: "Second color",
    className: "bg-highlight text-highlight-foreground",
  },
  invert: {
    label: "Dark or light opposite",
    className: "bg-invert text-invert-foreground",
  },
  secondary: {
    label: "Soft second color",
    className: "bg-secondary text-secondary-foreground",
  },
  tint: { label: "Soft main color", className: "bg-primary-3 text-primary-12" },
}

/* ---------------------------------- Team --------------------------------- */

export type Access = "manager" | "editor" | "viewer"
export const ACCESS: Record<Access, { label: string; text: string }> = {
  manager: { label: "Manager", text: "Everything except billing" },
  editor: { label: "Editor", text: "Orders, products and customers" },
  viewer: { label: "Viewer", text: "Looks, but changes nothing" },
}

export const PEOPLE = data.team
export const OWNER = PEOPLE[0]

/* ---------------------------------- Plan --------------------------------- */

export type PlanId = "studio" | "shop" | "warehouse"
export type Billing = { plan: PlanId; yearly: boolean }

export type Plan = {
  id: PlanId
  name: string
  monthly: number
  /** The price of one month when you pay for twelve at once. */
  yearly: number
  /** `null` is unlimited. */
  orders: number | null
  people: number
  storage: number
  locations: number
  support: string
}

export const PLANS: Plan[] = [
  {
    id: "studio",
    name: "Studio",
    monthly: 0,
    yearly: 0,
    orders: 50,
    people: 2,
    storage: 1,
    locations: 1,
    support: "By email",
  },
  {
    id: "shop",
    name: "Shop",
    monthly: 29,
    yearly: 24,
    orders: null,
    people: 10,
    storage: 20,
    locations: 1,
    support: "The same day",
  },
  {
    id: "warehouse",
    name: "Warehouse",
    monthly: 79,
    yearly: 66,
    orders: null,
    people: 50,
    storage: 200,
    locations: 5,
    support: "Within an hour",
  },
]

export const planOf = (id: PlanId) =>
  PLANS.find((plan) => plan.id === id) ?? PLANS[1]

/** Orders since the first of the month. */
export const ORDERS_THIS_MONTH = data.revenue
  .filter(({ date }) => date.startsWith(data.today.slice(0, 7)))
  .reduce((sum, { orders }) => sum + orders, 0)

/* ----------------------------- Notifications ----------------------------- */

export type Channel = "email" | "push" | "text"
export type EventId =
  "order" | "stock" | "refund" | "review" | "parcel" | "summary"
export type Channels = Record<Channel, boolean>

export type Notifications = {
  events: Record<EventId, Channels>
  /** Minutes after midnight. */
  quiet: { on: boolean; from: number; to: number }
}

/* ------------------------------- Appearance ------------------------------ */

export type Appearance = {
  mode: "light" | "dark" | "system"
  layout: "shelf" | "grid" | "poster"
  corners: "brand" | "square" | "round"
  density: "airy" | "normal" | "tight"
}

/* ---------------------------------- All ---------------------------------- */

/** Everything that waits for Save. */
export type Settings = {
  shop: Shop
  /** By name. `null` is about to be removed. */
  team: Record<string, Access | null>
  billing: Billing
  notifications: Notifications
  appearance: Appearance
}

const WEEKDAY: Hours = { open: true, from: "09:00", to: "18:00" }

export const DEFAULTS: Settings = {
  shop: {
    name: "Fernhill",
    mark: "hill",
    ground: "primary",
    street: "48 Alder Street",
    city: "Portland",
    state: "OR",
    zip: "97205",
    email: "hello@fernhill.example",
    currency: "USD",
    hours: {
      mon: WEEKDAY,
      tue: WEEKDAY,
      wed: WEEKDAY,
      thu: WEEKDAY,
      fri: WEEKDAY,
      sat: { open: true, from: "10:00", to: "16:00" },
      sun: { open: false, from: "10:00", to: "14:00" },
    },
  },
  team: {
    "Gino Nicolas": "manager",
    "Charlie Armstrong": "editor",
    "Drew Bernhard": "viewer",
    "Rozella VonRueden": "editor",
    "Danielle Reinger": "editor",
    "Damian Haley": "viewer",
    "Nathanial Terry": "editor",
  },
  billing: { plan: "shop", yearly: false },
  notifications: {
    events: {
      order: { email: true, push: true, text: false },
      stock: { email: true, push: false, text: false },
      refund: { email: true, push: true, text: false },
      review: { email: false, push: true, text: false },
      parcel: { email: true, push: true, text: true },
      summary: { email: true, push: false, text: false },
    },
    quiet: { on: true, from: 21 * 60, to: 7 * 60 },
  },
  appearance: {
    mode: "light",
    layout: "poster",
    corners: "brand",
    density: "normal",
  },
}

export type Change = <Id extends keyof Settings>(
  section: Id,
  patch: Partial<Settings[Id]>
) => void

/** One entry for everything that counts as a change of its own. */
function entries({
  shop: { hours, ...shop },
  team,
  billing,
  notifications: { events, quiet },
  appearance,
}: Settings): Record<keyof Settings, unknown[]> {
  return {
    shop: [...Object.values(shop), ...Object.values(hours)],
    team: Object.values(team),
    billing: Object.values(billing),
    notifications: [...Object.values(events), quiet],
    appearance: Object.values(appearance),
  }
}

export type Changes = Partial<Record<SectionId, number>>

/** Changes per section. A day, a person or an event counts as one. */
export function countChanges(draft: Settings, saved: Settings): Changes {
  const now = entries(draft)
  const before = entries(saved)
  const count = (id: keyof Settings) =>
    now[id].filter(
      (entry, index) =>
        JSON.stringify(entry) !== JSON.stringify(before[id][index])
    ).length
  return {
    shop: count("shop"),
    team: count("team"),
    billing: count("billing"),
    notifications: count("notifications"),
    appearance: count("appearance"),
  }
}

/* --------------------------------- Checks -------------------------------- */

export const isEmail = (text: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim())

export type ShopErrors = Partial<Record<keyof Shop | Day, string>>

export function shopErrors(shop: Shop): ShopErrors {
  const errors: ShopErrors = {}
  if (!shop.name.trim()) errors.name = "Your shop needs a name."
  if (!shop.street.trim()) errors.street = "Add a street and number."
  if (!shop.city.trim()) errors.city = "Add a city."
  if (!/^[A-Z]{2}$/.test(shop.state)) errors.state = "Two letters, like OR."
  if (!/^\d{5}$/.test(shop.zip)) errors.zip = "Five digits, like 97205."
  if (!isEmail(shop.email)) errors.email = "Use an address like name@shop.com."
  for (const day of DAYS) {
    const { open, from, to } = shop.hours[day]
    if (open && to <= from) errors[day] = "Closes before it opens."
  }
  return errors
}

/* --------------------------------- Words --------------------------------- */

export const toMinutes = (value: string) =>
  Number(value.slice(0, 2)) * 60 + Number(value.slice(3))

export const fromMinutes = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`

/** "18:00" as 6:00 PM */
export const clockTime = (value: string) =>
  time(new Date(`${data.today}T${value}:00Z`))

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`
