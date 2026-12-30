"use client"

import { useState } from "react"

import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import type { WorkOf } from "./agent-runs"
import { data } from "./data"
import { money, shortDate } from "./format"
import { StatusBadge } from "./parts"
import { APPEAR } from "./agent-stage"

const TOP_TOTAL = data.topProducts.reduce(
  (sum, { revenue }) => sum + revenue,
  0
)
const TILES = [
  "bg-invert text-invert-foreground",
  "bg-primary-3 text-primary-12",
  "bg-secondary text-secondary-foreground",
  "bg-highlight text-highlight-foreground",
  "bg-primary-3 text-primary-12",
]

function Hero({
  art,
  figure,
  text,
  ready,
}: {
  art: string
  figure: string
  text: string
  ready: boolean
}) {
  return (
    <section className="relative isolate flex min-h-64 flex-1 flex-col justify-end overflow-hidden rounded-xl bg-primary p-4 text-sm text-primary-foreground @2xl:p-5">
      <span
        aria-hidden
        className="absolute -top-6 -right-8 -z-10 grid size-72 place-items-center rounded-full bg-primary-foreground/20"
      >
        <ProductArt key={art} name={art} className={cn("size-48", APPEAR)} />
      </span>
      <p className="headline text-7xl leading-none tabular-nums @sm/result:text-8xl">
        {ready ? figure : "..."}
      </p>
      <h3 className="mt-2 font-medium">{ready ? text : "Reading the sales"}</h3>
    </section>
  )
}

/** The five best sellers. Point at one to see it large. */
function BestSellers({ ready }: { ready: boolean }) {
  const [active, setActive] = useState<string | null>(null)
  const shown = data.topProducts.find(({ name }) => name === active)
  return (
    <>
      <Hero
        ready={ready}
        art={shown?.name ?? data.topProducts[0].name}
        figure={money(shown?.revenue ?? TOP_TOTAL)}
        text={
          shown
            ? `${shown.name}, ${shown.sold} sold`
            : "from five products in 30 days"
        }
      />
      <div className="relative min-h-72 flex-1">
        <ul
          className="absolute inset-0 flex gap-2"
          onPointerLeave={() => setActive(null)}
        >
          {data.topProducts.map(({ name, revenue }, index) => (
            <li
              key={name}
              className="flex h-full min-w-0 flex-1 items-end"
              onPointerEnter={() => setActive(name)}
            >
              <button
                type="button"
                aria-label={`${name}, ${money(revenue)}`}
                aria-pressed={active === name}
                onClick={() => setActive(name)}
                onFocus={() => setActive(name)}
                className={cn(
                  "flex w-full press flex-col items-center justify-between overflow-hidden rounded-xl p-2 text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  ready ? TILES[index] : "bg-muted text-muted-foreground"
                )}
                style={{
                  height: `${ready ? 40 + (revenue / data.topProducts[0].revenue) * 60 : 40}%`,
                }}
              >
                <span aria-hidden className="tabular-nums">
                  {ready ? index + 1 : ""}
                </span>
                <ProductArt name={name} className="w-full max-w-20" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/** Real orders with the product somebody asked about. */
function ProductOrders({
  product,
  ready,
}: {
  product: string
  ready: boolean
}) {
  const orders = data.orders.filter((order) => order.product === product)
  return (
    <>
      <Hero
        ready={ready}
        art={product}
        figure={String(orders.length)}
        text={`of the last ${data.orders.length} orders are for ${product.toLowerCase()}`}
      />
      <ul className="grid gap-2">
        {orders.slice(0, 5).map(({ id, customer, date, status, total }, at) => (
          <li
            key={id}
            className="flex h-16 items-center gap-3 rounded-xl border bg-card px-4 text-sm text-card-foreground"
          >
            {ready ? (
              <span
                className={cn("flex min-w-0 flex-1 items-center gap-3", APPEAR)}
                style={{ transitionDelay: `${at * 60}ms` }}
              >
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate font-medium">{customer}</span>
                  <span className="block text-xs text-muted-foreground">
                    {id}, {shortDate(date)}
                  </span>
                </span>
                <StatusBadge status={status} />
                <span className="headline text-2xl leading-none tabular-nums">
                  {money(total)}
                </span>
              </span>
            ) : (
              <span className="h-3 w-1/2 rounded-sm bg-muted" />
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

export function ReportResult({
  work,
  ready,
}: {
  work: WorkOf<"report">
  ready: boolean
}) {
  return (
    <div className="flex min-h-full flex-col gap-3">
      {work.product ? (
        <ProductOrders product={work.product} ready={ready} />
      ) : (
        <BestSellers ready={ready} />
      )}
      {work.done && (
        <p
          className={cn(
            "rounded-xl bg-success px-4 py-3 text-sm font-semibold text-success-foreground",
            APPEAR
          )}
        >
          Sent to {data.team.length} people
        </p>
      )}
    </div>
  )
}
