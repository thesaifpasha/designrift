import { useState } from "react"

import { data, type Order, type OrderStatus } from "./data"

export type Category = "ceramics" | "linen" | "lamps" | "kitchen" | "gifts"

export const CATEGORIES: { id: Category; label: string; fill: string }[] = [
  { id: "ceramics", label: "Ceramics", fill: "var(--chart-1)" },
  { id: "linen", label: "Linen", fill: "var(--chart-2)" },
  { id: "lamps", label: "Lamps", fill: "var(--chart-3)" },
  { id: "kitchen", label: "Kitchen", fill: "var(--chart-4)" },
  { id: "gifts", label: "Gifts", fill: "var(--chart-5)" },
]

/*
 * Behind a drawing only tints will do. In some themes both main colors are the
 * same, and a product in that color would vanish on it.
 */
const TINT = "bg-primary-3 text-primary-12"
const SECOND = "bg-secondary text-secondary-foreground"

export type Product = {
  name: string
  category: Category
  price: number
  /** What a full shelf holds. */
  shelf: number
  ground: string
  /** How loud the label below the drawing is. */
  tone: Tone
}
export type Tone = "primary" | "highlight" | "calm"

const product = (
  name: string,
  category: Category,
  price: number,
  shelf: number,
  ground: string,
  tone: Tone = "calm"
): Product => ({ name, category, price, shelf, ground, tone })

export const PRODUCTS = [
  product("Paper globe lamp", "lamps", 74, 80, TINT, "primary"),
  product("Stoneware mug", "ceramics", 18, 240, SECOND),
  product("Linen napkins, set of 4", "linen", 36, 90, TINT),
  product("Speckled serving platter", "ceramics", 58, 60, SECOND, "highlight"),
  product("Enamel stockpot", "kitchen", 96, 50, TINT),
  product("Ribbed pasta bowl", "ceramics", 24, 160, TINT, "primary"),
  product("Linen duvet cover", "linen", 168, 40, SECOND),
  product("Brass reading lamp", "lamps", 128, 40, TINT, "highlight"),
  product("Glazed bud vase", "ceramics", 32, 100, SECOND),
  product("Oak chopping board", "kitchen", 48, 70, TINT, "primary"),
  product("Waffle bath towel", "linen", 42, 120, TINT),
  product("Wool throw", "gifts", 112, 60, TINT, "highlight"),
  product("Cherry wood spoon", "kitchen", 14, 200, SECOND),
  product("Beeswax candles, pair", "gifts", 16, 150, TINT, "primary"),
]

const byName = new Map(PRODUCTS.map((entry) => [entry.name, entry]))
export const findProduct = (name: string) => byName.get(name) ?? PRODUCTS[0]

const IN_STOCK = [62, 8, 5, 41, 14, 118, 27, 31, 73, 46, 88, 38, 164, 97]
/** The same limit as on the overview of the shop. */
const LOW_STOCK = 24

export type Stock = Record<string, number>
export const isLow = (stock: Stock, { name }: Product) =>
  stock[name] < LOW_STOCK

export type OrderLine = { product: Product; quantity: number }
export type OrderStep = { label: string; date: string; by?: string }
export type ShopOrder = Order & { lines: OrderLine[]; steps: OrderStep[] }

/** The data has the first product, the pieces and the total. This finds the rest. */
function linesOf({ product: name, items, total }: Order): OrderLine[] {
  const first = findProduct(name)
  if (first.price * items === total) {
    return [{ product: first, quantity: items }]
  }
  for (let quantity = 1; quantity < items; quantity++) {
    const rest = total - first.price * quantity
    const second = PRODUCTS.find(
      (entry) => entry !== first && entry.price * (items - quantity) === rest
    )
    if (second) {
      return [
        { product: first, quantity },
        { product: second, quantity: items - quantity },
      ]
    }
  }
  return [{ product: first, quantity: items }]
}

const HOUR = 3_600_000
/** The demo's clock stands still on Thursday afternoon. */
const NOW = "2026-10-15T14:24:00.000Z"
const PACKERS = data.team.filter(({ role }) => role.startsWith("Packing"))
const SUPPORT = data.team[4].name

function stepsOf({ id, date, status }: Order): OrderStep[] {
  const after = (hours: number) =>
    new Date(
      Math.min(Date.parse(date) + hours * HOUR, Date.parse(NOW) - HOUR)
    ).toISOString()
  const packer = PACKERS[Number(id.at(-1)) % PACKERS.length].name
  const paid = { label: "Paid", date }
  const packed = { label: "Packing", date: after(5), by: packer }
  if (status === "packing") return [paid, packed]
  if (status === "shipped") {
    return [paid, packed, { label: "Shipped", date: after(20), by: packer }]
  }
  if (status === "refunded") {
    return [paid, { label: "Refunded", date: after(26), by: SUPPORT }]
  }
  return [paid]
}

const ORDERS: ShopOrder[] = data.orders.map((order) => ({
  ...order,
  lines: linesOf(order),
  steps: stepsOf(order),
}))
const CUSTOMERS = new Set(data.orders.map(({ customer }) => customer))

/** Still has to leave the shop. */
export const isOpen = ({ status }: Order) =>
  status === "paid" || status === "packing" || status === "overdue"

const total = <Entry>(entries: Entry[], value: (entry: Entry) => number) =>
  entries.reduce((sum, entry) => sum + value(entry), 0)

/** The parts of a week are rounded. Ceramics take the odd dollar. */
const WEEKLY = data.weekly.map((week, index) => {
  const start = data.revenue.length - (data.weekly.length - index) * 7
  const days = data.revenue.slice(start, start + 7)
  const parts = total(CATEGORIES, ({ id }) => week[id])
  return {
    ...week,
    ceramics: week.ceramics + total(days, (day) => day.revenue) - parts,
  }
})

/** The numbers of the shop, with the orders that were added by hand. */
export function figuresOf(orders: ShopOrder[]) {
  const added = orders.slice(0, orders.length - ORDERS.length)
  const revenue = total(added, (order) => order.total)
  const returning = added.filter(({ customer }) =>
    CUSTOMERS.has(customer)
  ).length

  const days = [...data.revenue]
  const today = days[days.length - 1]
  days[days.length - 1] = {
    ...today,
    revenue: today.revenue + revenue,
    orders: today.orders + added.length,
    returning: today.returning + returning,
  }

  const weekly = [...WEEKLY]
  const week = { ...weekly[weekly.length - 1] }
  week.returning += returning
  week.firstTime += added.length - returning
  for (const { lines, total: amount } of added) {
    week[lines[0].product.category] += amount
  }
  weekly[weekly.length - 1] = week

  return {
    added: added.length,
    days,
    weekly,
    channels: data.channels.map((channel) =>
      channel.id === "store"
        ? { ...channel, revenue: channel.revenue + revenue }
        : channel
    ),
    sellers: data.topProducts
      .map((seller) => {
        const more = total(added, ({ lines }) =>
          lines[0].product.name === seller.name ? lines[0].quantity : 0
        )
        const { price } = findProduct(seller.name)
        return {
          name: seller.name,
          sold: seller.sold + more,
          revenue: seller.revenue + more * price,
        }
      })
      .sort((a, b) => b.revenue - a.revenue),
  }
}
export type Figures = ReturnType<typeof figuresOf>

type State = { orders: ShopOrder[]; stock: Stock }
const START: State = {
  orders: ORDERS,
  stock: Object.fromEntries(
    PRODUCTS.map(({ name }, index) => [name, IN_STOCK[index]])
  ),
}

const STEP_LABELS: Partial<Record<OrderStatus, string>> = {
  packing: "Packing",
  shipped: "Shipped",
  refunded: "Refunded",
}

/** Everything that can change in the demo. The last change can be taken back. */
export function useShop() {
  const [state, setState] = useState(START)
  const [notice, setNotice] = useState<{ text: string; before: State }>()
  /** Whoever is at the desk signs what happens to an order. */
  const [person, setPerson] = useState(data.team[0].name)

  const change = (next: State, text: string) => {
    setState(next)
    setNotice({ text, before: state })
  }

  return {
    ...state,
    person,
    setPerson,
    notice: notice?.text,
    dismiss: () => setNotice(undefined),
    undo: () => {
      if (notice) setState(notice.before)
      setNotice(undefined)
    },
    setStatus: (ids: string[], status: OrderStatus) => {
      const label = STEP_LABELS[status] ?? status
      const done = label.toLowerCase()
      change(
        {
          ...state,
          orders: state.orders.map((order) =>
            ids.includes(order.id)
              ? {
                  ...order,
                  status,
                  steps: [...order.steps, { label, date: NOW, by: person }],
                }
              : order
          ),
        },
        ids.length === 1
          ? `${ids[0]} is now ${done}`
          : `${ids.length} orders are now ${done}`
      )
    },
    restock: ({ name, shelf }: Product) =>
      change(
        { ...state, stock: { ...state.stock, [name]: shelf } },
        `${name} is back to ${shelf}`
      ),
    addOrder: (customer: string, item: Product, quantity: number) => {
      const id = `FH-${14_862 + state.orders.length - ORDERS.length}`
      const address = customer.toLowerCase().replace(/[^a-z]+/g, ".")
      change(
        {
          orders: [
            {
              id,
              customer,
              email: `${address}@example.com`,
              product: item.name,
              items: quantity,
              total: item.price * quantity,
              date: NOW,
              status: "paid",
              lines: [{ product: item, quantity }],
              steps: [{ label: "Paid", date: NOW }],
            },
            ...state.orders,
          ],
          stock: {
            ...state.stock,
            [item.name]: state.stock[item.name] - quantity,
          },
        },
        `${id} for ${customer} is in`
      )
    },
  }
}
export type Shop = ReturnType<typeof useShop>

/** Splits a whole number by weight without losing a piece. */
export function spread(whole: number, weights: number[]) {
  const sum = total(weights, (weight) => weight)
  let given = 0
  let reached = 0
  return weights.map((weight) => {
    reached += weight
    const part = Math.round((whole * reached) / sum) - given
    given += part
    return part
  })
}
