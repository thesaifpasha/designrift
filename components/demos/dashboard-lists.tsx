import { ArrowRightIcon } from "lucide-react"
import { useState } from "react"

import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import { findProduct, type Figures, type ShopOrder } from "./dashboard-shop"
import { count, money } from "./format"
import { StatusBadge } from "./parts"
import { Tile } from "./showcase-tiles"

export const rowButton =
  "press rounded-md text-left outline-none [--press:0.985] hover:bg-accent hover:text-accent-foreground active:bg-accent-active focus-visible:ring-3 focus-visible:ring-ring/50"

/** Point at a product to see it large. A click finds it on the shelf. */
export function BestSellers({
  sellers,
  onOpen,
  className,
}: {
  sellers: Figures["sellers"]
  onOpen: (name: string) => void
  className?: string
}) {
  const [active, setActive] = useState<string | null>(null)
  const shown = sellers.find(({ name }) => name === active) ?? sellers[0]
  const { ground } = findProduct(shown.name)

  return (
    <Tile className={cn("flex overflow-hidden p-0", className)}>
      <div
        aria-hidden
        className={cn(
          "flex w-[35%] shrink-0 flex-col transition-colors",
          ground
        )}
      >
        <div className="relative min-h-24 flex-1">
          <ProductArt
            name={shown.name}
            className="absolute inset-0 size-full p-3"
          />
        </div>
        <div className="bg-primary px-3.5 py-3 text-primary-foreground">
          <p className="headline text-4xl leading-none tabular-nums">
            {count(shown.sold)}
          </p>
          <p className="truncate text-xs font-medium">sold in 30 days</p>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-2">
        <h3 className="px-2 pt-1.5 pb-1 font-semibold">Best sellers</h3>
        <ol
          onPointerLeave={() => setActive(null)}
          className="flex flex-1 flex-col"
        >
          {sellers.map(({ name, revenue }) => (
            <li key={name} className="flex min-h-8 flex-1">
              <button
                type="button"
                onClick={() => onOpen(name)}
                onPointerEnter={() => setActive(name)}
                onFocus={() => setActive(name)}
                onBlur={() => setActive(null)}
                className={cn(
                  rowButton,
                  "flex w-full min-w-0 items-center justify-between gap-2 px-2",
                  name === shown.name && "bg-accent text-accent-foreground"
                )}
              >
                <span className="truncate">{name}</span>
                <span className="font-semibold tabular-nums">
                  {money(revenue)}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Tile>
  )
}

export function OrderRow({
  order,
  wide,
  onOpen,
}: {
  order: ShopOrder
  /** Has room for the product, unless the whole demo is narrow. */
  wide?: boolean
  onOpen: (id: string) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(order.id)}
      className={cn(
        rowButton,
        "grid h-full min-h-8 w-full grid-cols-[1fr_auto_3rem] items-center gap-x-3 px-2",
        wide && "@xl:grid-cols-[1fr_1fr_5rem_3rem]"
      )}
    >
      <span className="truncate font-medium">{order.customer}</span>
      {wide && (
        <span className="hidden truncate @xl:block">{order.product}</span>
      )}
      <StatusBadge status={order.status} />
      <span className="text-right font-semibold tabular-nums">
        {money(order.total)}
      </span>
    </button>
  )
}

export function RecentOrders({
  orders,
  onOpen,
  onOpenAll,
  className,
}: {
  orders: ShopOrder[]
  onOpen: (id: string) => void
  onOpenAll: () => void
  className?: string
}) {
  return (
    <Tile className={cn("flex flex-col p-2", className)}>
      <div className="flex items-center justify-between pl-2">
        <h3 className="font-semibold">Recent orders</h3>
        <button
          type="button"
          onClick={onOpenAll}
          className={cn(
            rowButton,
            "flex h-8 items-center gap-1 px-2 font-medium text-primary"
          )}
        >
          All orders
          <ArrowRightIcon className="size-4" />
        </button>
      </div>
      <ul className="flex flex-1 flex-col">
        {orders.map((order) => (
          <li key={order.id} className="flex-1">
            <OrderRow order={order} onOpen={onOpen} />
          </li>
        ))}
      </ul>
    </Tile>
  )
}
