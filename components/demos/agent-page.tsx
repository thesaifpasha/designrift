"use client"

import {
  CheckIcon,
  LockIcon,
  MonitorIcon,
  PlusIcon,
  SmartphoneIcon,
} from "lucide-react"
import { useRef, useState } from "react"

import { ProductArt } from "@/components/graphics/products"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { BannerArt, bannerLine, TypedLine } from "./agent-banner"
import type { Cue, WorkOf } from "./agent-runs"
import { DRAFTS, ITEMS, percentOff, salePrice, type ItemId } from "./agent-sale"
import { APPEAR, Stage } from "./agent-stage"
import { money } from "./format"
import { PRIMARY } from "./parts"

type PageProps = {
  sale: WorkOf<"sale">
  /** The parts that are finished. */
  seen: Set<string>
  /** A draft the agent holds up for a moment. */
  peek?: Cue["peek"]
  cursors: Cue[]
}

function Banner({
  sale,
  seen,
  peek,
  onShop,
}: Omit<PageProps, "cursors"> & { onShop: () => void }) {
  const draft = sale.skipped.includes("banner") ? "old" : (peek ?? sale.draft)
  const { field, button } = DRAFTS[draft]
  const ready = seen.has("banner")
  const line = bannerLine(draft, sale.headline)
  return (
    <div
      data-part="banner"
      className={cn(
        "relative isolate min-h-76 flex-1 overflow-hidden",
        ready ? field : "bg-primary-4"
      )}
    >
      <div
        data-part="art"
        className="absolute inset-y-0 right-0 -z-10 w-[54%] @sm/page:w-[60%] @xl/page:w-1/2"
      >
        {seen.has("art") && (
          <span
            key={draft}
            className="absolute inset-0 transition-[opacity,translate] duration-250 ease-out starting:-translate-y-8 starting:opacity-0 motion-reduce:starting:translate-y-0"
          >
            <BannerArt draft={draft} />
          </span>
        )}
      </div>
      <div className="absolute inset-0 flex flex-col justify-end p-4 @xl/page:p-6">
        <h3
          data-part="headline"
          className={cn(
            "min-h-[1.7em] content-end headline wrap-break-word",
            line.length > 12
              ? "max-w-[52%] text-4xl leading-[0.85]! @sm/page:text-5xl @xl/page:text-7xl"
              : "max-w-[4.2em] text-4xl leading-[0.85]! @min-[21rem]/page:text-5xl @sm/page:text-7xl @xl/page:text-8xl"
          )}
        >
          {seen.has("headline") && <TypedLine text={line} />}
        </h3>
        <p
          data-part="lead"
          className="mt-3 min-h-5 max-w-36 text-sm font-medium @sm/page:max-w-none"
        >
          {seen.has("lead") && (
            <span className={cn("block", APPEAR)}>
              {draft === "old"
                ? "New glazes for the cold months"
                : `${sale.discount}% off every lamp, until October 22`}
            </span>
          )}
        </p>
        <div data-part="button" className="mt-3 h-9 w-fit min-w-28">
          {seen.has("button") && (
            <Button
              key={draft}
              onClick={onShop}
              className={cn("px-4", APPEAR, button)}
            >
              {draft === "old" ? "See the bowls" : "Shop lamps"}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

function Product({
  item,
  sale,
  seen,
  inCart,
  onToggle,
}: {
  item: (typeof ITEMS)[number]
  sale: WorkOf<"sale">
  seen: Set<string>
  inCart: boolean
  onToggle: () => void
}) {
  const { id, name, price, ground } = item
  const now = salePrice(item, sale)
  const cheaper = seen.has(`price-${id}`) && now < price
  const ready = seen.has(id)
  return (
    <li className="group/item min-w-0">
      <div
        data-part={id}
        className={cn(
          "relative h-28 overflow-hidden rounded-xl transition-colors @xl/page:h-36",
          ready ? ground : "bg-muted"
        )}
      >
        {ready && (
          <>
            <ProductArt
              name={name}
              className={cn("mx-auto h-full pb-2", APPEAR)}
            />
            <Button
              size="icon-sm"
              aria-pressed={inCart}
              aria-label={`${name} in the cart`}
              onClick={onToggle}
              className={cn(
                "absolute right-2 bottom-2",
                inCart
                  ? PRIMARY
                  : "bg-background text-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent-active"
              )}
            >
              {inCart ? <CheckIcon /> : <PlusIcon />}
            </Button>
          </>
        )}
        {cheaper && (
          <span className="absolute top-2 left-2 rounded-md bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground tabular-nums transition-[opacity,scale] duration-200 ease-out starting:scale-75 starting:opacity-0 motion-reduce:starting:scale-100">
            -{percentOff(item, sale)}%
          </span>
        )}
      </div>
      <div className="mt-2 h-12">
        {ready ? (
          <p className="truncate text-sm leading-5 font-medium">{name}</p>
        ) : (
          <span className="mt-1 block h-3 w-2/3 rounded-sm bg-muted" />
        )}
        {ready && (
          <div className="flex items-end justify-between gap-2 text-xs">
            <p
              data-part={`price-${id}`}
              className="min-w-0 leading-none tabular-nums"
            >
              <span
                key={cheaper ? now : price}
                className={cn("flex items-baseline gap-1.5", APPEAR)}
              >
                <span className="headline text-2xl leading-7">
                  {money(cheaper ? now : price)}
                </span>
                {cheaper && (
                  <s className="text-muted-foreground">
                    <span className="sr-only">Before: </span>
                    {money(price)}
                  </s>
                )}
              </span>
            </p>
            <p
              data-part={`stock-${id}`}
              className="flex h-6 shrink-0 items-center gap-1.5"
            >
              {seen.has(`stock-${id}`) && (
                <>
                  <span
                    aria-hidden
                    className="size-1.5 rounded-full bg-success"
                  />
                  <span className="@max-sm/page:sr-only">In stock</span>
                </>
              )}
            </p>
          </div>
        )}
      </div>
    </li>
  )
}

/** The page the agent builds, in a small browser. It works like a shop. */
export function SalePage({ sale, seen, peek, cursors }: PageProps) {
  const [phone, setPhone] = useState(false)
  const [cart, setCart] = useState<ItemId[]>([])
  const products = useRef<HTMLUListElement>(null)
  const total = ITEMS.filter(({ id }) => cart.includes(id)).reduce(
    (sum, item) =>
      sum + (seen.has(`price-${item.id}`) ? salePrice(item, sale) : item.price),
    0
  )
  const Device = phone ? MonitorIcon : SmartphoneIcon

  return (
    <div className={cn("h-full rounded-xl", phone && "bg-primary-4 p-3")}>
      <section
        aria-label="Page preview"
        className={cn(
          "mx-auto flex h-full w-full flex-col overflow-hidden rounded-xl border border-primary-7 bg-background text-foreground",
          phone && "max-w-80"
        )}
      >
        <div className="flex h-10 shrink-0 items-center gap-2 border-b bg-muted px-2 text-xs">
          <p
            data-part="address"
            className="flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-md bg-background px-2.5 font-medium"
          >
            <LockIcon aria-hidden className="size-3 shrink-0" />
            <span className="truncate">fernhill.shop/lamps</span>
          </p>
          <span
            role="status"
            className={cn(
              "rounded-md px-2 py-1 font-semibold transition-colors",
              sale.done
                ? "bg-success text-success-foreground"
                : "bg-secondary text-secondary-foreground"
            )}
          >
            {sale.done ? "Live" : "Draft"}
          </span>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={phone ? "Show on a computer" : "Show on a phone"}
            className="hover:bg-background"
            onClick={() => setPhone(!phone)}
          >
            <Device />
          </Button>
        </div>
        <div className="@container/page min-h-0 flex-1">
          <Stage cursors={cursors} className="flex flex-col">
            <div className="flex h-11 shrink-0 items-center justify-between px-4">
              <span className="headline text-xl">Fernhill</span>
              <span
                aria-live="polite"
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-semibold tabular-nums transition-colors",
                  cart.length
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                )}
              >
                {cart.length
                  ? `${cart.length} in the cart, ${money(total)}`
                  : "Cart is empty"}
              </span>
            </div>
            <Banner
              sale={sale}
              seen={seen}
              peek={peek}
              onShop={() => {
                const list = products.current
                const scroller = list?.parentElement?.parentElement
                scroller?.scrollTo({ top: list?.offsetTop, behavior: "smooth" })
                list?.querySelector("button")?.focus({ preventScroll: true })
              }}
            />
            <ul
              ref={products}
              className="grid shrink-0 grid-cols-2 gap-3 p-3 @xl/page:grid-cols-4 @xl/page:p-4"
            >
              {ITEMS.map((item) => (
                <Product
                  key={item.id}
                  item={item}
                  sale={sale}
                  seen={seen}
                  inCart={cart.includes(item.id)}
                  onToggle={() =>
                    setCart(
                      cart.includes(item.id)
                        ? cart.filter((id) => id !== item.id)
                        : [...cart, item.id]
                    )
                  }
                />
              ))}
            </ul>
          </Stage>
        </div>
      </section>
    </div>
  )
}
