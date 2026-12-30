import { data } from "./data"
import { count, money } from "./format"
import { type Channel, type EventId, ORDERS_THIS_MONTH } from "./settings-data"

const WEEK = data.revenue.slice(-7)
const WEEK_REVENUE = WEEK.reduce((sum, { revenue }) => sum + revenue, 0)
const WEEK_ORDERS = WEEK.reduce((sum, { orders }) => sum + orders, 0)
const DAILY_ORDERS = ORDERS_THIS_MONTH / Number(data.today.slice(-2))

export type ShopNews = {
  id: EventId
  label: string
  /** How often it happens. */
  daily: number
  often: string
  title: string
  text: string
  product: string
}

export const EVENTS: ShopNews[] = [
  {
    id: "order",
    label: "New order",
    daily: DAILY_ORDERS,
    often: `${Math.round(DAILY_ORDERS)} a day`,
    title: "New order, $296",
    text: "Clayton Russel bought two items. Pack them by tomorrow.",
    product: "Brass reading lamp",
  },
  {
    id: "parcel",
    label: "Parcel problem",
    daily: 1,
    often: "1 a day",
    title: "A parcel is a day late",
    text: "FH-14683 missed its connection. It is due tomorrow before noon.",
    product: "Ribbed pasta bowl",
  },
  {
    id: "refund",
    label: "Refund request",
    daily: 0.5,
    often: "Every other day",
    title: "Refund for FH-14821",
    text: "Aliyah Heller sends a lamp back and asks for $74.",
    product: "Paper globe lamp",
  },
  {
    id: "stock",
    label: "Low stock",
    daily: 1,
    often: "1 a day",
    title: "Mugs are running out",
    text: "24 left on the shelf. They sell about 13 a day.",
    product: "Stoneware mug",
  },
  {
    id: "review",
    label: "New review",
    daily: 4,
    often: "4 a day",
    title: "Five stars for your vase",
    text: "The glaze is even better in person.",
    product: "Glazed bud vase",
  },
  {
    id: "summary",
    label: "Weekly summary",
    daily: 1 / 7,
    often: "Every Monday",
    title: `${money(WEEK_REVENUE)} in seven days`,
    text: `${count(WEEK_ORDERS)} orders. The paper globe lamp sold best.`,
    product: "Wool throw",
  },
]

export const CHANNELS: { id: Channel; label: string; fill: string }[] = [
  { id: "email", label: "Email", fill: "bg-primary text-primary-foreground" },
  {
    id: "push",
    label: "Push",
    fill: "bg-highlight text-highlight-foreground",
  },
  { id: "text", label: "Text", fill: "bg-invert text-invert-foreground" },
]
