"use client"

import { SearchIcon, Undo2Icon, XIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

import { OrdersView } from "./dashboard-orders"
import { Overview } from "./dashboard-overview"
import { ProductsView } from "./dashboard-products"
import { SearchResults } from "./dashboard-search"
import {
  figuresOf,
  findProduct,
  PRODUCTS,
  useShop,
  type Product,
} from "./dashboard-shop"
import { DashboardSidebar, type View } from "./dashboard-sidebar"
import { NewOrder } from "./new-order"

const SEARCH: Record<View, string> = {
  overview: "Search the shop",
  orders: "Search orders",
  products: "Search products",
}

/** Says what just changed and takes it back. Leaves by itself. */
function Notice({
  text,
  onUndo,
  onDismiss,
}: {
  text: string
  onUndo: () => void
  onDismiss: () => void
}) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 6000)
    return () => clearTimeout(timer)
    // A new notice starts a new component, so the first callback is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex max-w-full items-center gap-1 rounded-lg bg-invert py-1.5 pr-1.5 pl-4 text-sm text-invert-foreground transition-[opacity,translate] duration-200 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0">
      <span className="min-w-0 truncate font-medium">{text}</span>
      <Button
        size="sm"
        variant="ghost"
        onClick={onUndo}
        className="ml-2 hover:bg-invert-foreground hover:text-invert dark:hover:bg-invert-foreground"
      >
        <Undo2Icon data-icon="inline-start" />
        Undo
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Dismiss"
        onClick={onDismiss}
        className="hover:bg-invert-foreground hover:text-invert dark:hover:bg-invert-foreground"
      >
        <XIcon />
      </Button>
    </div>
  )
}

export function DashboardDemo() {
  const shop = useShop()
  const [view, setView] = useState<View>("overview")
  const [query, setQuery] = useState("")
  const [openOrder, setOpenOrder] = useState<string | null>(null)
  const [ordering, setOrdering] = useState(false)
  const [product, setProduct] = useState(PRODUCTS[0])
  const figures = useMemo(() => figuresOf(shop.orders), [shop.orders])

  const show = (next: View, search = "") => {
    setView(next)
    setQuery(search)
    setOpenOrder(null)
  }
  const showOrder = (id: string) => {
    show("orders")
    setOpenOrder(id)
  }
  const startOrder = (item: Product) => {
    setProduct(item)
    setOrdering(true)
  }

  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <div className="flex h-full flex-col-reverse @2xl:flex-row">
        <DashboardSidebar
          view={view}
          onViewChange={show}
          shop={shop}
          onOpenOrder={showOrder}
        />
        <div className="@container relative flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex shrink-0 items-center justify-between gap-3 px-3 pt-3 pb-2">
            <InputGroup className="max-w-96 bg-card">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label={SEARCH[view]}
                placeholder={SEARCH[view]}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </InputGroup>
            <NewOrder
              open={ordering}
              onOpenChange={setOrdering}
              product={product}
              onProductChange={setProduct}
              stock={shop.stock}
              onCreate={shop.addOrder}
            />
          </header>

          {view === "overview" &&
            (query.trim() ? (
              <SearchResults
                query={query}
                shop={shop}
                onOpenOrder={showOrder}
                onOpenProduct={(name) => show("products", name)}
              />
            ) : (
              <Overview
                figures={figures}
                orders={shop.orders}
                onOpenOrder={showOrder}
                onOpenOrders={() => show("orders")}
                onOpenProduct={(name) => show("products", name)}
              />
            ))}
          {view === "orders" && (
            <OrdersView
              shop={shop}
              query={query}
              open={openOrder}
              onOpenChange={setOpenOrder}
            />
          )}
          {view === "products" && (
            <ProductsView
              shop={shop}
              query={query}
              onClearQuery={() => setQuery("")}
              onOrder={(name) => startOrder(findProduct(name))}
            />
          )}

          <div
            role="status"
            className={cn(
              "pointer-events-none absolute inset-x-3 z-50 flex justify-center *:pointer-events-auto",
              // Above the pages, the selection and the buttons of an order.
              view === "orders" ? "bottom-19" : "bottom-3"
            )}
          >
            {shop.notice && (
              <Notice
                key={shop.notice}
                text={shop.notice}
                onUndo={shop.undo}
                onDismiss={shop.dismiss}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
