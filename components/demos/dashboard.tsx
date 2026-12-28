"use client"

import { ArrowDownRightIcon, ArrowUpRightIcon, SearchIcon } from "lucide-react"
import { useState } from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { Goals } from "./dashboard-goals"
import { RevenueBlocks, type RevenueBlock } from "./dashboard-revenue"
import { DashboardSidebar } from "./dashboard-sidebar"
import { WeekdayRadar, usualWeek } from "./dashboard-weekdays"
import { data, type Order, type RevenueDay } from "./data"
import { count, exactMoney, growth, money, shortDate } from "./format"
import { NewOrder } from "./new-order"
import { StatusBadge } from "./parts"

/** A block stands for a week or for a day. */
const PERIODS = [
  { name: "12 weeks", days: 84, perBlock: 7 },
  { name: "30 days", days: 30, perBlock: 1 },
]

const sum = (days: RevenueDay[], key: Exclude<keyof RevenueDay, "date">) =>
  days.reduce((total, day) => total + day[key], 0)

function toBlocks(days: RevenueDay[], perBlock: number): RevenueBlock[] {
  return Array.from({ length: days.length / perBlock }, (_, index) => {
    const part = days.slice(index * perBlock, (index + 1) * perBlock)
    return {
      date: part[0].date,
      revenue: sum(part, "revenue"),
      previous: sum(part, "previous"),
    }
  })
}

function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

function Change({ now, before }: { now: number; before: number }) {
  const change = growth(now, before)
  const down = change.startsWith("-")
  const Arrow = down ? ArrowDownRightIcon : ArrowUpRightIcon
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-medium tabular-nums",
        down ? "text-destructive" : "text-success"
      )}
    >
      <Arrow aria-hidden className="size-3" />
      {change}
    </span>
  )
}

/** Point at a block to read it. */
function Revenue({ className }: { className?: string }) {
  const [period, setPeriod] = useState(PERIODS[0])
  const [active, setActive] = useState<string>()

  const days = data.revenue.slice(-period.days)
  const blocks = toBlocks(days, period.perBlock)
  const shown = blocks.find(({ date }) => date === active)
  const [revenue, orders] = [sum(days, "revenue"), sum(days, "orders")]
  const [revenueBefore, ordersBefore] = [
    sum(days, "previous"),
    sum(days, "previousOrders"),
  ]
  const figures = [
    { label: "Orders", now: orders, before: ordersBefore, write: count },
    {
      label: "Average order",
      now: revenue / orders,
      before: revenueBefore / ordersBefore,
      write: exactMoney,
    },
    {
      label: "Returning",
      now: sum(days, "returning") / orders,
      before: sum(days, "previousReturning") / ordersBefore,
      write: (share: number) => `${Math.round(share * 100)}%`,
    },
  ]

  return (
    <Panel
      className={cn(
        "bg-[radial-gradient(70%_60%_at_50%_100%,color-mix(in_oklab,var(--primary)_12%,transparent),transparent)] pb-0",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">
          {shown
            ? `${period.perBlock > 1 ? "Week of " : ""}${shortDate(shown.date)}`
            : "Revenue"}
        </h3>
        <ToggleGroup
          aria-label="Period"
          size="sm"
          deselectable={false}
          value={[period.name]}
          onValueChange={([name]) => {
            setActive(undefined)
            setPeriod(PERIODS.find((entry) => entry.name === name) ?? period)
          }}
        >
          {PERIODS.map(({ name }) => (
            <ToggleGroupItem key={name} value={name}>
              {name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <p className="flex items-baseline gap-2.5">
        <span className="headline text-5xl leading-none tabular-nums">
          {money(shown?.revenue ?? revenue)}
        </span>
        <Change
          now={shown?.revenue ?? revenue}
          before={shown?.previous ?? revenueBefore}
        />
      </p>
      <div
        role="img"
        aria-label={`Revenue per ${period.perBlock > 1 ? "week" : "day"}`}
        className="relative mt-3 min-h-44 flex-1"
      >
        <RevenueBlocks
          blocks={blocks}
          active={active}
          onActiveChange={setActive}
        />
      </div>
      <dl className="-mx-4 mt-3 grid grid-cols-3 divide-x border-t">
        {figures.map(({ label, now, before, write }) => (
          <div key={label} className="min-w-0 px-4 py-2.5">
            <dt className="truncate text-xs text-muted-foreground">{label}</dt>
            <dd className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-semibold tabular-nums">{write(now)}</span>
              <Change now={now} before={before} />
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}

const WEEK = usualWeek(data.revenue)
const BUSIEST = WEEK.reduce((best, day) =>
  day.orders > best.orders ? day : best
)

function RecentOrders({
  orders,
  className,
}: {
  orders: Order[]
  className?: string
}) {
  return (
    <Panel className={cn("p-0 pb-1.5", className)}>
      <h3 className="px-4 pt-3.5 pb-2 text-sm font-semibold">Recent orders</h3>
      {orders.length === 0 && (
        <p className="px-4 py-6 text-sm text-muted-foreground">
          No orders match your search.
        </p>
      )}
      <ul>
        {orders.map((order) => (
          <li
            key={order.id}
            className="grid h-9 grid-cols-[1fr_auto_4rem] items-center gap-x-4 px-4 text-sm transition-colors hover:bg-accent hover:text-accent-foreground @3xl:grid-cols-[1fr_1fr_5.5rem_3.5rem_4rem]"
          >
            <span className="truncate font-medium">{order.customer}</span>
            <span className="hidden truncate @3xl:block">{order.product}</span>
            <StatusBadge status={order.status} />
            <span className="hidden tabular-nums @3xl:block">
              {shortDate(order.date)}
            </span>
            <span className="text-right font-medium tabular-nums">
              {money(order.total)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export function DashboardDemo() {
  const [query, setQuery] = useState("")
  const [orders, setOrders] = useState(data.orders)

  const search = query.trim().toLowerCase()
  const found = orders.filter((order) =>
    `${order.customer} ${order.product} ${order.id}`
      .toLowerCase()
      .includes(search)
  )

  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <div className="flex h-full">
        <DashboardSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5 @3xl:px-6">
            <h2 className="sr-only">Overview</h2>
            <InputGroup className="max-w-80 bg-card">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label="Search orders"
                placeholder="Search orders"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </InputGroup>
            <NewOrder
              onCreate={(customer, product) =>
                setOrders([
                  {
                    ...data.orders[0],
                    id: `FH-${14900 + orders.length}`,
                    customer,
                    product: product.name,
                    items: 1,
                    total: product.revenue / product.sold,
                    status: "paid",
                  },
                  ...orders,
                ])
              }
            />
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="grid min-h-full gap-4 p-4 @3xl:grid-cols-6 @3xl:grid-rows-[1fr_auto] @3xl:px-6 @3xl:py-5">
              <Revenue className="@3xl:col-span-4" />
              <Panel className="gap-3 @3xl:col-span-2">
                <h3 className="text-sm font-semibold">October goals</h3>
                <Goals />
              </Panel>
              <Panel className="min-h-72 @3xl:col-span-2">
                <h3 className="text-sm font-semibold">
                  {BUSIEST.name} is your busiest day
                </h3>
                <p className="text-xs text-muted-foreground">
                  {BUSIEST.orders} orders on average
                </p>
                <div className="relative -mx-2 flex-1">
                  <WeekdayRadar week={WEEK} />
                </div>
              </Panel>
              <RecentOrders
                orders={found.slice(0, 6)}
                className="@3xl:col-span-4"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
