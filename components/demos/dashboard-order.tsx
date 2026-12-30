import {
  CheckIcon,
  PackageOpenIcon,
  TruckIcon,
  Undo2Icon,
  XIcon,
} from "lucide-react"
import { useEffect, useRef } from "react"

import { ProductArt } from "@/components/graphics/products"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { isOpen, type ShopOrder } from "./dashboard-shop"
import type { OrderStatus } from "./data"
import { money, shortDate } from "./format"
import { Initials, PRIMARY, STATUSES } from "./parts"

/** What still has to happen, in order. */
const AHEAD = ["Packing", "Shipped"]

function Timeline({ order }: { order: ShopOrder }) {
  const done = order.steps.map(({ label, date, by }) => ({
    label,
    detail: by ? `${shortDate(date)}, ${by}` : shortDate(date),
    done: true,
  }))
  const ahead = isOpen(order)
    ? AHEAD.filter((label) => !done.some((step) => step.label === label)).map(
        (label) => ({
          label,
          detail:
            order.status === "overdue" && label === "Shipped"
              ? `Was due ${shortDate(order.date)}`
              : "Next",
          done: false,
        })
      )
    : []
  const steps = [...done, ...ahead]

  return (
    <ol>
      {steps.map(({ label, detail, done: past }, index) => (
        <li key={`${index}-${label}`} className="flex gap-3">
          <span aria-hidden className="flex flex-col items-center">
            <span
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full border-2 [&_svg]:size-3.5",
                past
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border"
              )}
            >
              {past && <CheckIcon strokeWidth={3} />}
            </span>
            {index < steps.length - 1 && (
              <span
                className={cn(
                  "min-h-3 w-0.5 flex-1",
                  steps[index + 1].done ? "bg-primary" : "bg-border"
                )}
              />
            )}
          </span>
          <span className="flex min-w-0 flex-1 justify-between gap-3 pb-3 leading-6">
            <span className={past ? "font-medium" : "text-muted-foreground"}>
              {label}
            </span>
            <span className="truncate text-xs leading-6 text-muted-foreground">
              {detail}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}

/** One order next to the list. On a phone it takes the place of the list. */
export function OrderDetail({
  order,
  onClose,
  onStatus,
}: {
  order: ShopOrder
  onClose: () => void
  onStatus: (status: OrderStatus) => void
}) {
  const closing = useRef<HTMLButtonElement>(null)
  useEffect(() => closing.current?.focus({ preventScroll: true }), [])

  const { status, lines } = order
  const label = STATUSES.find(({ value }) => value === status)?.label

  return (
    <section
      aria-label={`Order ${order.id}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose()
      }}
      className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card text-sm text-card-foreground transition-[opacity,translate] duration-200 ease-out @2xl:w-80 @2xl:flex-none @min-[75rem]:w-96 starting:translate-x-3 starting:opacity-0 motion-reduce:starting:translate-x-0"
    >
      <div className="shrink-0 bg-primary p-4 text-primary-foreground">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-medium tabular-nums">{order.id}</h3>
          <Button
            ref={closing}
            size="icon-sm"
            aria-label="Close order"
            onClick={onClose}
            className={cn(
              PRIMARY,
              "-my-1 -mr-1.5 focus-visible:ring-primary-foreground"
            )}
          >
            <XIcon />
          </Button>
        </div>
        <p className="mt-1 flex items-end justify-between gap-2">
          <span className="headline text-7xl leading-none tabular-nums">
            {money(order.total)}
          </span>
          <span className="mb-1 rounded-md bg-primary-foreground px-2 py-0.5 font-semibold text-(--primary)">
            {label}
          </span>
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex items-center gap-3">
          <Initials size="lg">
            {order.customer
              .split(" ")
              .map(([letter]) => letter)
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </Initials>
          <p className="min-w-0">
            <span className="block truncate font-semibold">
              {order.customer}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {order.email}
            </span>
          </p>
        </div>
        <ul className="grid max-h-96 flex-1 grid-cols-2 gap-2 @2xl:grid-cols-1">
          {lines.map(({ product, quantity }) => (
            <li
              key={product.name}
              className={cn(
                "flex min-w-0 flex-col rounded-lg p-3 @2xl:flex-row-reverse",
                product.ground,
                lines.length === 1 && "col-span-2 @2xl:col-span-1"
              )}
            >
              <span className="relative min-h-28 flex-1">
                <ProductArt
                  name={product.name}
                  className="absolute inset-0 size-full"
                />
              </span>
              <span className="mt-2 flex min-w-0 flex-1 flex-col justify-end @max-2xl:flex-none">
                <span className="font-medium">{product.name}</span>
                <span className="tabular-nums">
                  {quantity} at {money(product.price)}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <Timeline order={order} />
      </div>

      {status !== "refunded" && (
        <div className="flex shrink-0 gap-2 border-t p-3">
          {isOpen(order) && (
            <Button
              className={cn(PRIMARY, "flex-1")}
              onClick={() => onStatus("shipped")}
            >
              <TruckIcon data-icon="inline-start" />
              Mark as shipped
            </Button>
          )}
          {(status === "paid" || status === "overdue") && (
            <Button variant="secondary" onClick={() => onStatus("packing")}>
              <PackageOpenIcon data-icon="inline-start" />
              Pack
            </Button>
          )}
          {(status === "packing" || status === "shipped") && (
            <Button
              variant="outline"
              className={cn(status === "shipped" && "flex-1")}
              onClick={() => onStatus("refunded")}
            >
              <Undo2Icon data-icon="inline-start" />
              Refund
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
