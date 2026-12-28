/**
 * Writes components/demos/data.json: one consistent set of numbers, people and
 * orders for Fernhill, the homeware shop in every demo. Run it with
 * `node scripts/generate-demo-data.ts`. The seed and the dates are fixed, so
 * the same script always writes the same file.
 */
import { writeFileSync } from "node:fs"

import { faker } from "@faker-js/faker"

faker.seed(4823)

const DAY = 86_400_000
const TODAY = Date.UTC(2026, 9, 15) // a Thursday
const DAYS = 90
const WEEKS = 12

const iso = (time: number) => new Date(time).toISOString()
const day = (time: number) => iso(time).slice(0, 10)
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
const around = (value: number, spread: number) =>
  value * faker.number.float({ min: 1 - spread, max: 1 + spread })

const PRODUCTS = [
  { name: "Stoneware mug", category: "ceramics", price: 18 },
  { name: "Ribbed pasta bowl", category: "ceramics", price: 24 },
  { name: "Speckled serving platter", category: "ceramics", price: 58 },
  { name: "Glazed bud vase", category: "ceramics", price: 32 },
  { name: "Linen duvet cover", category: "linen", price: 168 },
  { name: "Linen napkins, set of 4", category: "linen", price: 36 },
  { name: "Waffle bath towel", category: "linen", price: 42 },
  { name: "Paper globe lamp", category: "lamps", price: 74 },
  { name: "Brass reading lamp", category: "lamps", price: 128 },
  { name: "Enamel stockpot", category: "kitchen", price: 96 },
  { name: "Oak chopping board", category: "kitchen", price: 48 },
  { name: "Cherry wood spoon", category: "kitchen", price: 14 },
  { name: "Beeswax candles, pair", category: "gifts", price: 16 },
  { name: "Wool throw", category: "gifts", price: 112 },
]

/* People */

const person = () => {
  const first = faker.person.firstName()
  const last = faker.person.lastName()
  return {
    name: `${first} ${last}`,
    email: `${first}.${last}@example.com`
      .toLowerCase()
      .replace(/[^a-z.@]/g, ""),
    initials: first[0] + last[0],
  }
}

const people = faker.helpers
  .uniqueArray(person, 90)
  .filter((entry) => !/[-']/.test(entry.name))
const byInitials = new Map(people.map((entry) => [entry.initials, entry]))
const ROLES = [
  "Owner",
  "Operations",
  "Packing lead",
  "Packing",
  "Customer support",
  "Buying",
  "Photography",
  "Marketing",
]
const team = [...byInitials.values()]
  .slice(0, ROLES.length)
  .map(({ name, initials }, index) => ({ name, role: ROLES[index], initials }))
const teamNames = new Set(team.map((member) => member.name))
const customers = people.filter((entry) => !teamNames.has(entry.name))

/* Revenue: a slow rise, a weekly rhythm that peaks on Sunday, a little noise */

const RHYTHM = [1.3, 1.12, 0.94, 0.86, 0.87, 0.89, 1.05]

const revenue = Array.from({ length: DAYS }, (_, index) => {
  const time = TODAY - (DAYS - 1 - index) * DAY
  const progress = index / (DAYS - 1)
  const rhythm = RHYTHM[new Date(time).getUTCDay()]
  const catalog = 520 * Math.exp(-(((index - 68) / 8) ** 2))
  const current = 2280 + 760 * progress + 130 * Math.sin(index / 9) + catalog
  const before = 2360 + 560 * progress + 190 * Math.sin(index / 6 + 2)
  const amount = Math.round(around(current * rhythm, 0.035))
  const orders = Math.round(around(amount / 112, 0.03))
  const previousOrders = Math.round(around((before * rhythm) / 109, 0.03))
  return {
    date: day(time),
    revenue: amount,
    previous: Math.round(around(before * rhythm, 0.035)),
    orders,
    previousOrders,
    returning: Math.round(orders * around(0.35 + 0.05 * progress, 0.04)),
    previousReturning: Math.round(
      previousOrders * around(0.34 + 0.03 * progress, 0.04)
    ),
  }
})

/* The same revenue by week, split over what was sold */

const weekly = Array.from({ length: WEEKS }, (_, index) => {
  const days = revenue.slice(
    DAYS - (WEEKS - index) * 7,
    DAYS - (WEEKS - index - 1) * 7
  )
  const total = sum(days.map((entry) => entry.revenue))
  const progress = index / (WEEKS - 1)
  const shares = {
    ceramics: around(0.3 - 0.02 * progress, 0.05),
    linen: around(0.27 - 0.06 * progress, 0.05),
    lamps: around(0.15 + 0.08 * progress, 0.05),
    kitchen: around(0.17, 0.05),
    gifts: around(0.11 + 0.02 * progress, 0.05),
  }
  const whole = sum(Object.values(shares))
  const part = (share: number) => Math.round((total * share) / whole)
  const orders = sum(days.map((entry) => entry.orders))
  const returning = sum(days.map((entry) => entry.returning))
  return {
    week: days[0].date,
    ceramics: part(shares.ceramics),
    linen: part(shares.linen),
    lamps: part(shares.lamps),
    kitchen: part(shares.kitchen),
    gifts: part(shares.gifts),
    firstTime: orders - returning,
    returning,
  }
})

const lastDays = revenue.slice(-30)
const monthTotal = sum(lastDays.map((entry) => entry.revenue))

const channels = [
  { id: "store", label: "Online store", share: 0.58 },
  { id: "social", label: "Instagram", share: 0.17 },
  { id: "wholesale", label: "Wholesale", share: 0.12 },
  { id: "market", label: "Market stall", share: 0.08 },
  { id: "registry", label: "Gift registry", share: 0.05 },
].map(({ id, label, share }) => ({
  id,
  label,
  revenue: Math.round(monthTotal * share),
}))

const topProducts = [
  { name: "Paper globe lamp", share: 0.118 },
  { name: "Linen duvet cover", share: 0.104 },
  { name: "Enamel stockpot", share: 0.083 },
  { name: "Stoneware mug", share: 0.071 },
  { name: "Wool throw", share: 0.054 },
].map(({ name, share }) => {
  const { price } = PRODUCTS.find((product) => product.name === name)!
  const sold = Math.round((monthTotal * share) / price)
  return { name, sold, revenue: sold * price }
})

/* Orders: the newest are being worked on, the older ones have left */

let orderNumber = 14862
let placed = TODAY + 14.4 * 3_600_000

const orders = Array.from({ length: 60 }, (_, index) => {
  const customer = customers[index]
  const lines = faker.helpers
    .arrayElements(PRODUCTS, { min: 1, max: 2 })
    .map((product) => ({
      ...product,
      quantity: product.price < 40 ? faker.number.int({ min: 1, max: 4 }) : 1,
    }))
  const minutes = faker.number.int({ min: 35, max: 560 })
  placed -= minutes * 60_000
  orderNumber -= Math.ceil((minutes / 1440) * 28)
  const status =
    index < 6
      ? ["paid", "packing", "shipped", "paid", "refunded", "overdue"][index]
      : faker.helpers.weightedArrayElement(
          index < 18
            ? [
                { value: "paid", weight: 4 },
                { value: "packing", weight: 5 },
                { value: "shipped", weight: 4 },
                { value: "overdue", weight: 1 },
              ]
            : [
                { value: "shipped", weight: 12 },
                { value: "refunded", weight: 2 },
                { value: "overdue", weight: 1 },
              ]
        )
  return {
    id: `FH-${orderNumber}`,
    customer: customer.name,
    email: customer.email,
    product: lines[0].name,
    items: sum(lines.map((line) => line.quantity)),
    total: sum(lines.map((line) => line.quantity * line.price)),
    date: iso(placed),
    status,
  }
})

/* The packing board */

const cards = [
  ["to-pack", "6 stoneware mugs", "fragile", 16],
  ["to-pack", "Linen duvet cover and napkins", "gift", 16],
  ["to-pack", "Brass reading lamp", "fragile", 19],
  ["to-pack", "Wool throw for Lisbon", "abroad", 19],
  ["to-pack", "12 cherry wood spoons", "wholesale", 20],
  ["packing", "Speckled serving platter", "fragile", 15],
  ["packing", "Two paper globe lamps", "rush", 15],
  ["packing", "Enamel stockpot", "rush", 16],
  ["packing", "Napkins for a wedding, 40 pieces", "wholesale", 19],
  ["ready", "Beeswax candles, 3 pairs", "gift", 15],
  ["ready", "Oak chopping board", "gift", 15],
  ["ready", "Pasta bowls for Oslo, set of 8", "abroad", 16],
  ["shipped", "Waffle bath towels, 4 pieces", "rush", 14],
  ["shipped", "Glazed bud vases, 2 pieces", "fragile", 14],
].map(([column, title, label, due], index) => ({
  id: `card-${index + 1}`,
  column,
  title,
  label,
  due: day(Date.UTC(2026, 9, Number(due))),
  order: orders[index].id,
  assignee: team[(index * 3 + 1) % team.length].initials,
}))

/* One working week, Monday October 12 to Friday October 16. Hours in UTC. */

const events = (
  [
    [12, 9, 9.5, "Weekly planning", "team"],
    [12, 10.5, 12, "Photo shoot: autumn lamps", "studio"],
    [12, 13, 14, "Supplier call: Porto linen", "buying"],
    [12, 15, 16, "Courier pickup", "shipping"],
    [13, 9.5, 11, "Kiln test, moss glaze", "studio"],
    [13, 11.5, 12.5, "Support handover", "team"],
    [13, 14, 15.5, "Holiday catalog review", "marketing"],
    [14, 9, 10, "Stock count: ceramics", "stock"],
    [14, 11, 12, "New packer, first day", "team"],
    [14, 13, 14.5, "Wholesale visit: Oak & Co", "buying"],
    [14, 15, 16, "Courier pickup", "shipping"],
    [15, 10, 11.5, "Newsletter draft", "marketing"],
    [15, 13, 14, "Damaged parcels", "problem"],
    [16, 9, 10.5, "Lamp samples arrive", "buying"],
    [16, 11.5, 12.5, "Team lunch", "team"],
    [16, 15, 16, "Courier pickup", "shipping"],
  ] as const
).map(([date, from, to, title, kind], index) => ({
  id: `event-${index + 1}`,
  title,
  kind,
  weekly: kind === "shipping" || title.startsWith("Weekly"),
  start: iso(Date.UTC(2026, 9, date) + from * 3_600_000),
  end: iso(Date.UTC(2026, 9, date) + to * 3_600_000),
}))

/* One support conversation about a real order from the list */

const late = orders.find(
  (order) =>
    order.status === "shipped" && Date.parse(order.date) < TODAY - 5 * DAY
)!
const firstName = late.customer.split(" ")[0]

const conversation = {
  customer: late.customer,
  initials: customers.find((entry) => entry.name === late.customer)!.initials,
  order: late.id,
  messages: [
    {
      id: "question",
      from: "customer",
      text: `Hi, my order ${late.id} was meant to arrive yesterday and it's a birthday present for Saturday. Do you know where it is?`,
    },
    {
      id: "answer",
      from: "agent",
      text: `Hi ${firstName}, your parcel missed its connection last night. It reached the depot in your city at 7 this morning and is due tomorrow before noon, so it will be there for Saturday.`,
    },
    {
      id: "thanks",
      from: "customer",
      text: "Great, thank you. Can the driver leave it with a neighbor if I'm out?",
    },
    {
      id: "neighbor",
      from: "agent",
      text: "Yes. I added a note for the driver to try next door first. You will get a text when it is delivered.",
    },
  ],
  steps: [
    { id: "order", title: `Looked up order ${late.id}`, time: "0.4s" },
    { id: "carrier", title: "Checked the carrier", time: "1.2s" },
  ],
}

const data = {
  today: day(TODAY),
  team,
  orders,
  revenue,
  weekly,
  channels,
  topProducts,
  cards,
  events,
  conversation,
}

writeFileSync(
  new URL("../components/demos/data.json", import.meta.url),
  `${JSON.stringify(data, null, 2)}\n`
)
