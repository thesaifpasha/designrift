import { PlusIcon, TruckIcon } from "lucide-react"
import { useState } from "react"

import { ProductArt } from "@/components/graphics/products"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { findProducts, NothingFound } from "./dashboard-search"
import {
  CATEGORIES,
  isLow,
  PRODUCTS,
  type Category,
  type Product,
  type Shop,
  type Stock,
  type Tone,
} from "./dashboard-shop"
import { money } from "./format"
import { PRIMARY } from "./parts"

type Filter = Category | "all" | "low"
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  ...CATEGORIES,
  { id: "low", label: "Low stock" },
]

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "name", label: "Name" },
  { value: "price", label: "Highest price" },
  { value: "stock", label: "Lowest stock" },
]

function sortProducts(products: Product[], sort: string, stock: Stock) {
  if (sort === "name") {
    return products.toSorted((a, b) => a.name.localeCompare(b.name))
  }
  if (sort === "price") return products.toSorted((a, b) => b.price - a.price)
  if (sort === "stock") {
    return products.toSorted((a, b) => stock[a.name] - stock[b.name])
  }
  return products
}

/** The label of a card, and the track and the fill of its stock bar. */
const TONES: Record<Tone, [label: string, track: string, fill: string]> = {
  primary: [
    "bg-primary text-primary-foreground",
    "bg-primary-foreground/25",
    "bg-primary-foreground",
  ],
  highlight: [
    "bg-highlight text-highlight-foreground",
    "bg-highlight-foreground/25",
    "bg-highlight-foreground",
  ],
  calm: ["", "bg-muted", "bg-primary"],
}

function ProductCard({
  product,
  left,
  low,
  large,
  onRestock,
  onOrder,
}: {
  product: Product
  left: number
  low: boolean
  /** The first one stands out. */
  large?: boolean
  onRestock: () => void
  onOrder: () => void
}) {
  const { name, price, shelf, ground } = product
  // The warning has to be the loudest thing on its card.
  const [label, track, fill] = TONES[low ? "calm" : product.tone]
  return (
    <li
      className={cn(
        "flex min-h-64 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card text-sm text-card-foreground",
        !large && "basis-[calc(50%-0.75rem)] @2xl:basis-[calc(33%-0.75rem)]",
        large && "@max-2xl:min-h-80"
      )}
    >
      <div className={cn("relative flex min-h-0 flex-1 p-3", ground)}>
        <div className={cn("relative flex-1", large ? "min-h-52" : "min-h-38")}>
          <ProductArt
            name={name}
            className={cn(
              "absolute inset-x-0 bottom-0 w-full",
              large ? "h-full" : "h-[calc(100%-1.75rem)]"
            )}
          />
        </div>
        <p
          className={cn(
            "absolute top-3 left-3.5 headline leading-none tabular-nums",
            large ? "text-6xl" : "text-3xl"
          )}
        >
          {money(price)}
        </p>
        <Button
          size="icon-sm"
          aria-label={`Order ${name}`}
          disabled={left < 1}
          onClick={onOrder}
          className="absolute top-2 right-2 bg-card text-card-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent-active"
        >
          <PlusIcon />
        </Button>
      </div>
      <div className={cn("p-3 transition-colors", label)}>
        <h3 className="truncate font-semibold">{name}</h3>
        <div className="mt-1 flex h-7 items-center justify-between gap-2">
          {low ? (
            <>
              <span className="rounded-md bg-warning px-2 py-0.5 text-xs font-semibold text-warning-foreground tabular-nums">
                {left > 0 ? `Only ${left} left` : "Sold out"}
              </span>
              <Button size="xs" className={PRIMARY} onClick={onRestock}>
                <TruckIcon data-icon="inline-start" />
                Restock
              </Button>
            </>
          ) : (
            <span className="text-xs tabular-nums">
              {left} of {shelf} in stock
            </span>
          )}
        </div>
        <div
          aria-hidden
          className={cn(
            "mt-2 h-2 overflow-hidden rounded-[min(var(--radius-sm),0.25rem)]",
            track
          )}
        >
          <span
            className={cn(
              "block h-full origin-left transition-[scale] duration-250 ease-in-out motion-reduce:transition-none",
              low ? "bg-warning dark:bg-warning-text" : fill
            )}
            style={{ scale: `${left / shelf} 1` }}
          />
        </div>
      </div>
    </li>
  )
}

export function ProductsView({
  shop,
  query,
  onClearQuery,
  onOrder,
}: {
  shop: Shop
  query: string
  onClearQuery: () => void
  onOrder: (name: string) => void
}) {
  const [filter, setFilter] = useState<Filter>("all")
  const [sort, setSort] = useState(SORTS[0].value)

  const matches = (product: Product, id: Filter) =>
    id === "all" ||
    (id === "low" ? isLow(shop.stock, product) : product.category === id)
  const shown = sortProducts(
    findProducts(query).filter((product) => matches(product, filter)),
    sort,
    shop.stock
  )

  // Rows are filled to the end, however many products there are.
  const beside = shown.slice(1, 5)
  const below = shown.slice(5)
  const card = (product: Product, large?: boolean) => (
    <ProductCard
      key={product.name}
      product={product}
      left={shop.stock[product.name]}
      low={isLow(shop.stock, product)}
      large={large}
      onRestock={() => shop.restock(product)}
      onOrder={() => onOrder(product.name)}
    />
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pt-1 pb-3">
      <h2 className="sr-only">Products</h2>
      <div className="flex shrink-0 items-start gap-2">
        <div
          role="group"
          aria-label="Category"
          className="-m-1 flex min-w-0 flex-1 [scrollbar-width:none] gap-1.5 overflow-x-auto p-1 @2xl:flex-wrap"
        >
          {FILTERS.map(({ id, label }) => {
            const on = filter === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(id)}
                className={cn(
                  "flex h-8 shrink-0 press items-center gap-1.5 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  on
                    ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary-hover"
                )}
              >
                {label}
                <span className="hidden text-xs tabular-nums @xl:inline">
                  {PRODUCTS.filter((product) => matches(product, id)).length}
                </span>
              </button>
            )
          })}
        </div>
        <Select
          items={SORTS}
          value={sort}
          onValueChange={(value) => setSort(value ?? SORTS[0].value)}
        >
          <SelectTrigger size="sm" aria-label="Sort by" className="bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {SORTS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {shown.length === 0 ? (
        <NothingFound text="Nothing on this shelf">
          <Button
            className={PRIMARY}
            onClick={() => {
              setFilter("all")
              onClearQuery()
            }}
          >
            Show all products
          </Button>
        </NothingFound>
      ) : (
        <>
          <ul
            className={cn(
              "grid flex-1 gap-3",
              beside.length > 0 && "@2xl:grid-cols-2"
            )}
          >
            {card(shown[0], true)}
            {beside.length > 0 && (
              <li className="flex">
                <ul className="flex flex-1 flex-wrap gap-3 @2xl:*:basis-[calc(50%-0.75rem)]">
                  {beside.map((product) => card(product))}
                </ul>
              </li>
            )}
          </ul>
          {below.length > 0 && (
            <ul className="flex flex-wrap gap-3 @min-[75rem]:*:basis-[calc(20%-0.75rem)]">
              {below.map((product) => card(product))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
