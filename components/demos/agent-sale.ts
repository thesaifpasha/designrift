/* The autumn lamp sale: its banners, its prices and what it should earn. */

import { data } from "./data"

export type DraftId = "season" | "dark" | "stay"
export type ItemId = "globe" | "brass" | "candles" | "throw"

export type Sale = {
  draft: DraftId
  /** Replaces the draft's own line. */
  headline?: string
  /** Percent off every lamp. */
  discount: number
  /** Changes the visitor took back. */
  skipped: string[]
  subject: string
  /** The email in two sentences instead of four. */
  brief: boolean
  /** The email as it went out. Later changes don't reach it. */
  mailed?: Sale
}

export const DRAFTS: Record<
  DraftId | "old",
  { headline: string; field: string; button: string }
> = {
  season: {
    headline: "Lamp season",
    field: "bg-primary text-primary-foreground",
    button:
      "bg-primary-foreground text-(color:--primary) hover:bg-primary-foreground/90 active:bg-primary-foreground/80",
  },
  dark: {
    headline: "Dark by six",
    field: "bg-invert text-invert-foreground",
    button:
      "bg-invert-foreground text-invert hover:bg-invert-foreground/90 active:bg-invert-foreground/80",
  },
  stay: {
    headline: "Stay in",
    field: "bg-highlight text-highlight-foreground",
    button:
      "bg-highlight-foreground text-highlight hover:bg-highlight-foreground/90 active:bg-highlight-foreground/80",
  },
  old: {
    headline: "Soup bowls",
    field: "bg-secondary text-secondary-foreground",
    button:
      "bg-secondary-foreground text-secondary hover:bg-secondary-foreground/90 active:bg-secondary-foreground/80",
  },
}
export const DRAFT_IDS: DraftId[] = ["season", "dark", "stay"]

export const ITEMS: {
  id: ItemId
  name: string
  price: number
  lamp: boolean
  ground: string
}[] = [
  {
    id: "globe",
    name: "Paper globe lamp",
    price: 74,
    lamp: true,
    ground: "bg-secondary",
  },
  {
    id: "brass",
    name: "Brass reading lamp",
    price: 128,
    lamp: true,
    ground: "bg-primary-3",
  },
  {
    id: "candles",
    name: "Beeswax candles, pair",
    price: 16,
    lamp: false,
    ground: "bg-primary-3",
  },
  {
    id: "throw",
    name: "Wool throw",
    price: 112,
    lamp: false,
    ground: "bg-secondary",
  },
]

/** What goes with a lamp is 10% off, whatever the lamps cost. */
const EXTRAS = 10
export const SUBSCRIBERS = 2480

export const percentOff = ({ lamp }: { lamp: boolean }, sale: Sale) =>
  lamp ? sale.discount : EXTRAS

/** Whole dollars, always rounded in the customer's favor. */
export function salePrice(item: (typeof ITEMS)[number], sale: Sale) {
  if (sale.skipped.includes(item.id)) return item.price
  return Math.floor((item.price * (100 - percentOff(item, sale))) / 100)
}

const WEEK = data.revenue.slice(-7)
const LAMP_SHARE =
  data.weekly[data.weekly.length - 1].lamps /
  WEEK.reduce((sum, day) => sum + day.revenue, 0)
/** Thursday to Thursday, as the sale will run. */
const USUAL = data.revenue
  .slice(-8)
  .map(({ revenue }) => Math.round(revenue * LAMP_SHARE))
const COST_SHARE = 0.45

const total = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0)

/** Every percent off sells three percent more lamps, as it did last fall. */
export function forecast(discount: number) {
  const off = discount / 100
  const lift = 1 + 3 * off
  const days = USUAL.map((usual, index) => ({
    date: `2026-10-${15 + index}`,
    usual,
    sale: Math.round(usual * lift * (1 - off)),
  }))
  const revenue = total(days.map(({ sale }) => sale))
  return {
    days,
    revenue,
    usual: total(USUAL),
    profit: Math.round(revenue - total(USUAL) * lift * COST_SHARE),
  }
}

export const LAMP_WEEKS = data.weekly.slice(-4).map(({ lamps }) => lamps)
