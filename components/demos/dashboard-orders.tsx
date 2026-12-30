"use client"

import { createColumnHelper, useTable } from "@tanstack/react-table"
import { PackageOpenIcon, TruckIcon, XIcon } from "lucide-react"
import { createContext, useContext, useMemo, useRef, useState } from "react"
import { flushSync } from "react-dom"

import {
  DataGrid,
  dataGridFeatures,
} from "@/components/reui/data-grid/data-grid"
import { DataGridColumnHeader } from "@/components/reui/data-grid/data-grid-column-header"
import { DataGridPagination } from "@/components/reui/data-grid/data-grid-pagination"
import { DataGridScrollArea } from "@/components/reui/data-grid/data-grid-scroll-area"
import {
  DataGridTable,
  DataGridTableRowSelect,
  DataGridTableRowSelectAll,
} from "@/components/reui/data-grid/data-grid-table"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { OrderDetail } from "./dashboard-order"
import { findOrders, NothingFound } from "./dashboard-search"
import { isOpen, type Shop, type ShopOrder } from "./dashboard-shop"
import type { OrderStatus } from "./data"
import { money, shortDate } from "./format"
import { STATUSES, StatusBadge } from "./parts"

const TABS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  ...STATUSES,
]
/** Solid when chosen, a tint of the same color when not. */
const TAB_COLORS: Record<OrderStatus | "all", [on: string, off: string]> = {
  all: [
    "bg-primary text-primary-foreground",
    "bg-secondary text-secondary-foreground hover:bg-secondary-hover",
  ],
  paid: [
    "bg-info text-info-foreground",
    "bg-info/20 text-info-foreground hover:bg-info/30 dark:bg-info/45 dark:hover:bg-info/55",
  ],
  packing: [
    "bg-warning text-warning-foreground",
    "bg-warning/25 text-warning-foreground hover:bg-warning/35 dark:bg-warning/45 dark:hover:bg-warning/55",
  ],
  shipped: [
    "bg-success text-success-foreground",
    "bg-success/20 text-success-foreground hover:bg-success/30 dark:bg-success/45 dark:hover:bg-success/55",
  ],
  refunded: [
    "bg-invert text-invert-foreground",
    "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground",
  ],
  overdue: [
    "bg-destructive text-background",
    "bg-destructive/10 text-destructive hover:bg-destructive/20",
  ],
}

/** Cells keep their identity, so they learn from here which order is open. */
const OpenOrder = createContext<{
  open: string | null
  onOpen: (id: string) => void
}>({ open: null, onOpen: () => {} })

/** Row clicks are for the pointer. This is the same for the keyboard. */
function CustomerCell({ order }: { order: ShopOrder }) {
  const { open, onOpen } = useContext(OpenOrder)
  return (
    <button
      type="button"
      data-order={order.id}
      aria-current={open === order.id || undefined}
      onClick={(event) => {
        event.stopPropagation()
        onOpen(order.id)
      }}
      className="block w-full rounded-sm text-left leading-snug outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="block truncate font-medium">{order.customer}</span>
      <span className="block truncate text-xs text-muted-foreground">
        <span className="tabular-nums @xl:hidden">
          {order.id}, {shortDate(order.date)}
        </span>
        <span className="hidden @xl:inline">{order.email}</span>
      </span>
    </button>
  )
}

/** Columns a narrow grid has no room for. */
const from = {
  xl: {
    headerClassName: "hidden @xl:table-cell",
    cellClassName: "hidden @xl:table-cell whitespace-nowrap",
  },
  "3xl": {
    headerClassName: "hidden @3xl:table-cell",
    cellClassName: "hidden @3xl:table-cell whitespace-nowrap",
  },
}

const helper = createColumnHelper<typeof dataGridFeatures, ShopOrder>()
const columns = helper.columns([
  helper.display({
    id: "select",
    header: () => <DataGridTableRowSelectAll />,
    cell: ({ row }) => <DataGridTableRowSelect row={row} />,
  }),
  helper.accessor("id", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Order" />
    ),
    cell: ({ getValue }) => (
      <span className="text-muted-foreground tabular-nums">{getValue()}</span>
    ),
    meta: from.xl,
  }),
  helper.accessor("customer", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Customer" />
    ),
    cell: ({ row }) => <CustomerCell order={row.original} />,
    meta: { cellClassName: "w-full max-w-0 @3xl:w-[30%]" },
  }),
  helper.accessor("product", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Items" />
    ),
    cell: ({ row: { original } }) => (
      <>
        {original.product}
        {original.items > 1 && (
          <span className="text-muted-foreground"> +{original.items - 1}</span>
        )}
      </>
    ),
    meta: from["3xl"],
  }),
  helper.accessor("status", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Status" />
    ),
    cell: ({ getValue }) => <StatusBadge status={getValue()} />,
  }),
  helper.accessor("date", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Date" />
    ),
    cell: ({ getValue }) => (
      <span className="tabular-nums">{shortDate(getValue())}</span>
    ),
    meta: from.xl,
  }),
  helper.accessor("total", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Total" />
    ),
    cell: ({ getValue }) => (
      <span className="font-semibold tabular-nums">{money(getValue())}</span>
    ),
    meta: {
      headerClassName: "[&>div]:justify-end",
      cellClassName: "text-right",
    },
  }),
])

const inverted =
  "bg-invert-foreground text-invert hover:bg-invert-foreground/90 hover:text-invert"

/** Takes the place of the pages while orders are selected. */
function SelectionBar({
  selected,
  onStatus,
  onClear,
}: {
  selected: ShopOrder[]
  onStatus: (ids: string[], status: OrderStatus) => void
  onClear: () => void
}) {
  const unpacked = selected.filter(
    ({ status }) => status === "paid" || status === "overdue"
  )
  const unsent = selected.filter(isOpen)
  const total = selected.reduce((sum, order) => sum + order.total, 0)
  const apply = (orders: ShopOrder[], status: OrderStatus) =>
    onStatus(
      orders.map(({ id }) => id),
      status
    )

  return (
    <div
      role="group"
      aria-label="Selected orders"
      className="flex min-h-13 shrink-0 flex-wrap items-center gap-2 rounded-xl bg-invert py-2 pr-2 pl-4 text-sm text-invert-foreground"
    >
      <p className="mr-auto font-medium tabular-nums">
        {selected.length} selected, {money(total)}
      </p>
      <Button
        size="sm"
        disabled={unpacked.length === 0}
        onClick={() => apply(unpacked, "packing")}
        className={inverted}
      >
        <PackageOpenIcon data-icon="inline-start" />
        Pack {unpacked.length}
      </Button>
      <Button
        size="sm"
        disabled={unsent.length === 0}
        onClick={() => apply(unsent, "shipped")}
        className={inverted}
      >
        <TruckIcon data-icon="inline-start" />
        Ship {unsent.length}
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Clear selection"
        onClick={onClear}
        className="hover:bg-invert-foreground hover:text-invert dark:hover:bg-invert-foreground"
      >
        <XIcon />
      </Button>
    </div>
  )
}

export function OrdersView({
  shop,
  query,
  open,
  onOpenChange,
}: {
  shop: Shop
  query: string
  open: string | null
  onOpenChange: (id: string | null) => void
}) {
  const root = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<OrderStatus | "all">("all")

  const found = useMemo(
    () => findOrders(shop.orders, query),
    [shop.orders, query]
  )
  const shown = useMemo(
    () =>
      status === "all"
        ? found
        : found.filter((order) => order.status === status),
    [found, status]
  )
  const table = useTable({
    features: dataGridFeatures,
    columns,
    data: shown,
    getRowId: (order) => order.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 12 } },
  })
  const selection = table.state.rowSelection
  const selected = shop.orders.filter(({ id }) => selection[id])
  const order = shop.orders.find(({ id }) => id === open)

  const close = () => {
    flushSync(() => onOpenChange(null))
    root.current
      ?.querySelector<HTMLElement>(`[data-order="${open}"]`)
      ?.focus({ preventScroll: true })
  }
  const context = useMemo(
    () => ({ open, onOpen: onOpenChange }),
    [open, onOpenChange]
  )

  return (
    <div ref={root} className="flex min-h-0 flex-1 gap-3 px-3 pt-1 pb-3">
      <h2 className="sr-only">Orders</h2>
      <div
        className={cn(
          "@container min-w-0 flex-1 flex-col gap-3 @2xl:flex",
          order ? "hidden" : "flex"
        )}
      >
        <div
          role="group"
          aria-label="Status"
          className="grid shrink-0 grid-cols-3 gap-1.5 @lg:grid-cols-6"
        >
          {TABS.map(({ value, label }) => {
            const on = status === value
            const orders = found.filter(
              (entry) => value === "all" || entry.status === value
            ).length
            return (
              <button
                key={value}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setStatus(value)
                  table.setPageIndex(0)
                }}
                className={cn(
                  "flex min-w-0 press items-baseline justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 @lg:flex-col @lg:justify-start @lg:gap-0",
                  TAB_COLORS[value][on ? 0 : 1]
                )}
              >
                <span className="order-last headline text-xl leading-none tabular-nums @lg:order-none @lg:text-3xl">
                  {orders}
                </span>
                <span className="truncate font-medium">{label}</span>
              </button>
            )
          })}
        </div>

        {shown.length === 0 ? (
          <NothingFound text="No orders here" />
        ) : (
          <OpenOrder value={context}>
            <DataGrid
              table={table}
              recordCount={shown.length}
              onRowClick={({ id }) => onOpenChange(id)}
              tableLayout={{ headerSticky: true, width: "auto" }}
              tableClassNames={{
                headerSticky: "sticky top-0 z-40 bg-card",
                bodyRow:
                  "transition-colors hover:bg-accent data-[state=selected]:bg-accent has-aria-[current]:bg-primary-3 has-aria-[current]:text-primary-12 has-aria-[current]:[&_.text-muted-foreground]:text-primary-12 [&>td]:py-1.5",
              }}
            >
              <div className="min-h-0 flex-1 overflow-hidden rounded-xl border bg-card text-card-foreground *:h-full">
                <DataGridScrollArea className="h-full">
                  <DataGridTable />
                </DataGridScrollArea>
              </div>
              {selected.length > 0 ? (
                <SelectionBar
                  selected={selected}
                  onClear={() => table.resetRowSelection(true)}
                  onStatus={(ids, next) => {
                    shop.setStatus(ids, next)
                    table.resetRowSelection(true)
                  }}
                />
              ) : (
                <DataGridPagination
                  sizes={[12, 24, 60]}
                  moreLimit={3}
                  info="{from} to {to} of {count}"
                  className="min-h-13 shrink-0 grow-0 flex-row justify-between gap-y-2 py-0 [&>div]:flex-row [&>div]:py-0 [&>div:first-child]:hidden @xl:[&>div:first-child]:flex [&>div:last-child]:w-full [&>div:last-child]:justify-between @xl:[&>div:last-child]:w-auto [&>div:last-child>div:first-child]:hidden @md:[&>div:last-child>div:first-child]:block"
                />
              )}
            </DataGrid>
          </OpenOrder>
        )}
      </div>
      {order && (
        <OrderDetail
          key={order.id}
          order={order}
          onClose={close}
          onStatus={(next) => shop.setStatus([order.id], next)}
        />
      )}
    </div>
  )
}
