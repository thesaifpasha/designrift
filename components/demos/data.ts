import raw from "./data.json"

export type OrderStatus =
  "paid" | "packing" | "shipped" | "refunded" | "overdue"
export type Order = {
  id: string
  customer: string
  email: string
  product: string
  items: number
  total: number
  date: string
  status: OrderStatus
}

export type CardColumn = "to-pack" | "packing" | "ready" | "shipped"
export type CardLabel = "fragile" | "gift" | "rush" | "abroad" | "wholesale"
export type PackingCard = {
  id: string
  column: CardColumn
  title: string
  label: CardLabel
  due: string
  order: string
  assignee: string
}

export type EventKind =
  "team" | "studio" | "buying" | "marketing" | "stock" | "shipping" | "problem"
export type ShopEvent = {
  id: string
  title: string
  kind: EventKind
  weekly: boolean
  start: string
  end: string
}

export type ChatMessage = {
  id: string
  from: "customer" | "agent"
  text: string
}

export type RevenueDay = (typeof raw.revenue)[number]

/** Everything the demos show. See scripts/generate-demo-data.ts. */
export const data = raw as Omit<
  typeof raw,
  "orders" | "cards" | "events" | "conversation"
> & {
  orders: Order[]
  cards: PackingCard[]
  events: ShopEvent[]
  conversation: Omit<typeof raw.conversation, "messages"> & {
    messages: ChatMessage[]
  }
}
