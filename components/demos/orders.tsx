"use client"

import { createColumnHelper, useTable } from "@tanstack/react-table"
import { SearchIcon } from "lucide-react"
import { useMemo, useState } from "react"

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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { data, type Order } from "./data"
import { money, shortDate } from "./format"
import { PRIMARY, STATUSES, StatusBadge } from "./parts"

const FILTERS = [{ value: "all", label: "All statuses" }, ...STATUSES]

/** Columns a phone-sized container has no room for. */
const from2xl = (width: string) => ({
  headerClassName: `hidden @2xl:table-cell ${width}`,
  cellClassName: "hidden @2xl:table-cell whitespace-nowrap",
})

const helper = createColumnHelper<typeof dataGridFeatures, Order>()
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
    meta: from2xl("@4xl:w-[13%]"),
  }),
  helper.accessor("customer", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Customer" />
    ),
    cell: ({ row }) => (
      <span className="block truncate leading-snug">
        <span className="font-medium">{row.original.customer}</span>
        <br />
        <span className="hidden text-xs text-muted-foreground @2xl:inline">
          {row.original.email}
        </span>
        <span className="@2xl:hidden">
          <StatusBadge status={row.original.status} />
        </span>
      </span>
    ),
    meta: { cellClassName: "w-full max-w-0 @4xl:w-auto @4xl:max-w-none" },
  }),
  helper.accessor("product", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Items" />
    ),
    cell: ({ row: { original } }) => (
      <span className="block truncate">
        {original.product}
        {original.items > 1 && (
          <span className="text-muted-foreground"> +{original.items - 1}</span>
        )}
      </span>
    ),
    meta: from2xl("@4xl:w-[25%]"),
  }),
  helper.accessor("status", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Status" />
    ),
    cell: ({ getValue }) => <StatusBadge status={getValue()} />,
    meta: from2xl("@4xl:w-[13%]"),
  }),
  helper.accessor("date", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Date" />
    ),
    cell: ({ getValue }) => (
      <span className="tabular-nums">{shortDate(getValue())}</span>
    ),
    meta: from2xl("@4xl:w-[11%]"),
  }),
  helper.accessor("total", {
    header: ({ column }) => (
      <DataGridColumnHeader column={column} title="Total" />
    ),
    cell: ({ getValue }) => (
      <span className="font-medium tabular-nums">{money(getValue())}</span>
    ),
    meta: {
      headerClassName: "@4xl:w-[10%] [&>div]:justify-end",
      cellClassName: "text-right",
    },
  }),
])

export function OrdersDemo() {
  const [orders, setOrders] = useState(data.orders)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("all")

  const shown = useMemo(() => {
    const search = query.trim().toLowerCase()
    return orders.filter(
      (order) =>
        (status === "all" || order.status === status) &&
        `${order.id} ${order.customer} ${order.email} ${order.product}`
          .toLowerCase()
          .includes(search)
    )
  }, [orders, query, status])

  const table = useTable({
    features: dataGridFeatures,
    columns,
    data: shown,
    getRowId: (order) => order.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
  })
  const selected = table.state.rowSelection
  const selectedCount = Object.values(selected).filter(Boolean).length

  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <DataGrid
        table={table}
        recordCount={shown.length}
        emptyMessage="No orders match these filters."
        tableLayout={{ headerSticky: true, width: "auto" }}
        tableClassNames={{
          headerSticky: "sticky top-0 z-40 bg-card",
          bodyRow: "hover:bg-accent/50 [&>td]:py-1",
        }}
      >
        <div className="flex h-full flex-col gap-4 p-4 @3xl:p-6">
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <h2 className="mr-auto text-lg font-semibold tracking-tight">
              Orders
            </h2>
            {selectedCount > 0 && (
              <Button
                className={PRIMARY}
                onClick={() => {
                  setOrders(
                    orders.map((order) =>
                      selected[order.id]
                        ? { ...order, status: "shipped" }
                        : order
                    )
                  )
                  table.resetRowSelection(true)
                }}
              >
                Mark {selectedCount} as shipped
              </Button>
            )}
            <div className="flex w-full gap-2 @2xl:w-auto">
              <InputGroup className="bg-card @2xl:w-64">
                <InputGroupAddon>
                  <SearchIcon />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  aria-label="Filter orders"
                  placeholder="Filter orders"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </InputGroup>
              <Select
                items={FILTERS}
                value={status}
                onValueChange={(value) => setStatus(value ?? "all")}
              >
                <SelectTrigger aria-label="Status" className="bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {FILTERS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden rounded-xl border bg-card text-card-foreground">
            <DataGridScrollArea className="h-full">
              <DataGridTable />
            </DataGridScrollArea>
          </div>
          <DataGridPagination
            sizes={[10, 20, 60]}
            moreLimit={3}
            info="{from} to {to} of {count}"
            className="shrink-0 grow-0 flex-row justify-between gap-y-2 py-0 [&>div]:flex-row [&>div]:py-0 [&>div:first-child]:hidden @lg:[&>div:first-child]:flex [&>div:last-child]:w-full [&>div:last-child]:justify-between @lg:[&>div:last-child]:w-auto [&>div:last-child>div:first-child]:hidden @lg:[&>div:last-child>div:first-child]:block"
          />
        </div>
      </DataGrid>
    </div>
  )
}
