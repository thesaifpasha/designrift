"use client"

import { ShoppingBagIcon } from "lucide-react"

import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import { money } from "./format"
import type { Appearance, Shop } from "./settings-data"
import { ShopLogo } from "./settings-parts"

type Item = { name: string; short: string; price: number }

const LAMP: Item = {
  name: "Paper globe lamp",
  short: "Globe lamp",
  price: 74,
}
const ITEMS: Item[] = [
  { name: "Stoneware mug", short: "Mug", price: 18 },
  { name: "Glazed bud vase", short: "Bud vase", price: 32 },
  { name: "Enamel stockpot", short: "Stockpot", price: 96 },
  { name: "Wool throw", short: "Throw", price: 112 },
  { name: "Ribbed pasta bowl", short: "Pasta bowl", price: 24 },
  { name: "Beeswax candles, pair", short: "Candles", price: 16 },
  { name: "Linen duvet cover", short: "Duvet", price: 168 },
  { name: "Brass reading lamp", short: "Brass lamp", price: 128 },
]
const GROUNDS = ["bg-primary-3", "bg-secondary", "bg-muted"]

const DENSITY = {
  airy: { space: "gap-6 p-6", grid: "gap-5", columns: "grid-cols-2", items: 4 },
  normal: {
    space: "gap-4 p-4",
    grid: "gap-3",
    columns: "grid-cols-3",
    items: 6,
  },
  tight: {
    space: "gap-2 p-2",
    grid: "gap-1.5",
    columns: "grid-cols-4",
    items: 8,
  },
}

/** Undefined keeps the corners of the theme. */
export const RADIUS: Record<Appearance["corners"], string | undefined> = {
  brand: undefined,
  square: "0rem",
  round: "1.25rem",
}

const shopButton =
  "press outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

function Product({
  item,
  ground,
  onAdd,
}: {
  item: Item
  ground: string
  onAdd: () => void
}) {
  return (
    <button
      type="button"
      onClick={onAdd}
      aria-label={`Add ${item.name} to the bag`}
      className={cn(shopButton, "group/item flex min-w-0 flex-col rounded-xl")}
    >
      <span
        className={cn(
          "grid min-h-16 w-full flex-1 place-items-center rounded-xl p-2",
          ground
        )}
      >
        <ProductArt
          name={item.name}
          className="size-full max-h-32 transition-transform duration-200 ease-out group-hover/item:-translate-y-1 motion-reduce:transition-none @3xl/front:max-h-44"
        />
      </span>
      <span className="mt-1 flex w-full justify-between gap-1 px-0.5 text-xs font-medium">
        <span className="truncate">{item.short}</span>
        <span className="tabular-nums">{money(item.price)}</span>
      </span>
    </button>
  )
}

/** Goods side by side on boards, as in the shop itself. */
function Shelves({ rows, onAdd }: { rows: Item[][]; onAdd: () => void }) {
  return rows.map((row, index) => (
    <div key={index} className="flex min-h-0 flex-1 flex-col">
      <div
        className={cn(
          "flex min-h-24 flex-1 items-end rounded-t-xl px-3",
          GROUNDS[index % GROUNDS.length]
        )}
      >
        {row.map((item) => (
          <button
            key={item.name}
            type="button"
            onClick={onAdd}
            aria-label={`Add ${item.name} to the bag`}
            className={cn(shopButton, "min-w-0 flex-1 rounded-lg")}
          >
            <ProductArt
              name={item.name}
              /* The drawings stand 16 of 120 units above their box. */
              className="mx-auto max-h-36 w-full translate-y-[13.3%]"
            />
          </button>
        ))}
      </div>
      <div className="flex rounded-b-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
        {row.map((item) => (
          <span key={item.name} className="min-w-0 flex-1 truncate text-center">
            {item.short}
            <span className="hidden tabular-nums @md/front:inline">
              {" "}
              {money(item.price)}
            </span>
          </span>
        ))}
      </div>
    </div>
  ))
}

function chunk(items: Item[], size: number) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size)
  )
}

/** The shop as its customers see it. Everything in it can be bought. */
export function Storefront({
  shop,
  look: { layout, corners, density },
  mode,
  bag,
  onAdd,
  className,
}: {
  shop: Shop
  look: Appearance
  mode: "light" | "dark"
  bag: number
  onAdd: () => void
  className?: string
}) {
  const { space, grid, columns, items } = DENSITY[density]
  const radius = RADIUS[corners]
  return (
    <div
      data-mode={mode}
      style={
        radius === undefined
          ? undefined
          : ({ "--radius": radius } as React.CSSProperties)
      }
      className={cn(
        "@container/front flex flex-col overflow-hidden bg-background text-sm text-foreground",
        space,
        className
      )}
    >
      <div className="flex items-center gap-2">
        <ShopLogo shop={shop} className="size-8" />
        <p className="mr-auto truncate headline text-lg">
          {shop.name || "No name"}
        </p>
        <p className="flex h-8 items-center gap-1.5 rounded-md bg-highlight px-2.5 text-xs font-medium text-highlight-foreground tabular-nums">
          <ShoppingBagIcon aria-hidden className="size-3.5" />
          {bag}
          <span className="sr-only"> in the bag</span>
        </p>
      </div>

      {layout === "poster" && (
        <>
          <div className="flex min-h-60 flex-[1.8]">
            <div className="flex min-w-0 flex-1 flex-col justify-between rounded-l-2xl bg-primary p-4 text-primary-foreground">
              <p className="headline text-3xl leading-[0.9] @md/front:text-5xl @3xl/front:text-7xl">
                Longer
                <br />
                evenings
              </p>
              <button
                type="button"
                onClick={onAdd}
                className={cn(
                  shopButton,
                  "h-9 w-fit rounded-md bg-primary-foreground px-3.5 font-medium text-(color:--primary) hover:bg-primary-foreground/90"
                )}
              >
                Buy, {money(LAMP.price)}
              </button>
            </div>
            <div className="grid min-w-0 flex-1 place-items-center rounded-r-2xl bg-primary-3 p-2">
              <ProductArt name={LAMP.name} className="size-full max-h-96" />
            </div>
          </div>
          <div className={cn("grid flex-1", columns, grid)}>
            {ITEMS.slice(0, items / 2).map((item, index) => (
              <Product
                key={item.name}
                item={item}
                ground={GROUNDS[index % GROUNDS.length]}
                onAdd={onAdd}
              />
            ))}
          </div>
        </>
      )}
      {layout === "grid" && (
        <div className={cn("grid flex-1", columns, grid)}>
          {[LAMP, ...ITEMS].slice(0, items).map((item, index) => (
            <Product
              key={item.name}
              item={item}
              ground={GROUNDS[index % GROUNDS.length]}
              onAdd={onAdd}
            />
          ))}
        </div>
      )}
      {layout === "shelf" && (
        <Shelves rows={chunk(ITEMS.slice(0, items), items / 2)} onAdd={onAdd} />
      )}
    </div>
  )
}
