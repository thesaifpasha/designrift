"use client"

import { useId, useState } from "react"

import { ProductArt } from "@/components/graphics/products"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { bannerLine } from "./agent-banner"
import type { Change, Cue, WorkOf } from "./agent-runs"
import { DRAFTS, forecast, ITEMS, salePrice } from "./agent-sale"
import { Stage } from "./agent-stage"
import { growth, money, shortDate } from "./format"

type TabProps = {
  sale: WorkOf<"sale">
  cursors: Cue[]
  onEdit: (change: Change) => void
}

const TALLEST = Math.max(
  ...[5, 10, 20, 30, 40].flatMap((off) =>
    forecast(off).days.map(({ sale }) => sale)
  )
)

/** Drag the discount. The forecast, the page and the email follow. */
export function SaleNumbers({ sale, cursors, onEdit }: TabProps) {
  const [active, setActive] = useState<number | null>(null)
  const { days, revenue, usual, profit } = forecast(sale.discount)
  const day = active === null ? null : days[active]

  return (
    <Stage cursors={cursors} className="flex flex-col gap-3">
      <section
        data-part="forecast"
        className="flex min-h-80 flex-1 flex-col rounded-xl bg-primary p-4 text-sm text-primary-foreground @2xl:p-5"
      >
        <div className="flex justify-between gap-3 font-medium">
          <h3>{day ? shortDate(day.date) : "Lamp sales, October 15 to 22"}</h3>
          <p className="tabular-nums">
            {growth(day ? day.sale : revenue, day ? day.usual : usual)}
          </p>
        </div>
        <p className="mt-1 headline text-7xl leading-none tabular-nums">
          {money(day ? day.sale : revenue)}
        </p>
        <div
          role="img"
          aria-label={`Expected lamp sales per day, ${money(revenue)} in total`}
          onPointerLeave={() => setActive(null)}
          className="relative mt-5 min-h-32 flex-1"
        >
          <div className="absolute inset-0 -mx-1 flex">
            {days.map((entry, index) => (
              <span
                key={entry.date}
                onPointerEnter={() => setActive(index)}
                className="relative h-full flex-1"
              >
                <span
                  className={cn(
                    "absolute inset-x-1 bottom-0 h-full origin-bottom rounded-t-sm transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none",
                    active === null || active === index
                      ? "bg-primary-foreground"
                      : "bg-primary-foreground/55"
                  )}
                  style={{ transform: `scaleY(${entry.sale / TALLEST})` }}
                />
                <span
                  className="absolute inset-x-1 bottom-0 rounded-t-sm bg-primary/35"
                  style={{ height: `${(entry.usual / TALLEST) * 100}%` }}
                />
              </span>
            ))}
          </div>
        </div>
        <p className="mt-2 text-xs">
          The lower part is what a day without the sale brings.
        </p>
      </section>
      <div className="grid grid-cols-2 gap-3">
        <section
          data-part="discount"
          className="col-span-2 rounded-xl bg-secondary p-4 text-sm text-secondary-foreground"
        >
          <div className="flex items-end justify-between gap-3">
            <h3 className="font-semibold">Discount on lamps</h3>
            <p className="headline text-5xl leading-none tabular-nums">
              {sale.discount}%
            </p>
          </div>
          <Slider
            aria-label="Discount on lamps"
            min={5}
            max={40}
            step={5}
            value={[sale.discount]}
            onValueChange={(value) => {
              const discount = [value].flat()[0]
              onEdit({
                discount,
                subject: `${discount}% off every lamp, until October 22`,
              })
            }}
            className="mt-4 [&_[data-slot=slider-thumb]]:bg-background [&_[data-slot=slider-track]]:bg-secondary-active"
          />
        </section>
        <section className="rounded-xl border bg-card p-4 text-sm text-card-foreground">
          <p className="headline text-3xl leading-none tabular-nums">
            {money(profit)}
          </p>
          <h3 className="mt-1.5">left after costs</h3>
        </section>
        <section className="rounded-xl border bg-card p-4 text-sm text-card-foreground">
          <p className="headline text-3xl leading-none tabular-nums">
            {money(usual)}
          </p>
          <h3 className="mt-1.5">without a sale</h3>
        </section>
      </div>
    </Stage>
  )
}

/** Everything the agent touched. Switch a change off and it is undone. */
export function SaleChanges({
  sale,
  seen,
  cursors,
  onEdit,
}: TabProps & { seen: Set<string> }) {
  const id = useId()
  const rows = [
    {
      key: "banner",
      ready: seen.has("headline"),
      art:
        sale.draft === "dark"
          ? "Brass reading lamp"
          : sale.draft === "stay"
            ? "Wool throw"
            : "Paper globe lamp",
      ground: DRAFTS[sale.draft].field,
      name: "Banner",
      before: DRAFTS.old.headline,
      after: bannerLine(sale.draft, sale.headline),
    },
    ...ITEMS.map((item) => ({
      key: item.id as string,
      ready: seen.has(`price-${item.id}`),
      art: item.name,
      ground: item.ground,
      name: item.name,
      before: money(item.price),
      after: money(salePrice({ ...item }, { ...sale, skipped: [] })),
    })),
  ]
  const kept = rows.filter(
    ({ key, ready }) => ready && !sale.skipped.includes(key)
  ).length

  return (
    <Stage cursors={cursors} className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-3 rounded-xl bg-invert p-4 text-sm font-medium text-invert-foreground">
        <h3>
          {sale.done ? "Changes on the live page" : "Changes in this draft"}
        </h3>
        <p className="headline text-6xl leading-none tabular-nums">{kept}</p>
      </div>
      <ul className="flex flex-1 flex-col gap-2">
        {rows.map(({ key, ready, art, ground, name, before, after }) => {
          const on = ready && !sale.skipped.includes(key)
          return (
            <li key={key} className="flex min-h-20 flex-1">
              <label
                htmlFor={`${id}-${key}`}
                className={cn(
                  "flex w-full items-center gap-3 overflow-hidden rounded-xl border bg-card pr-4 text-sm text-card-foreground",
                  ready &&
                    "press cursor-pointer [--press:0.985] hover:border-border-hover"
                )}
              >
                <span
                  className={cn(
                    "relative h-full w-28 shrink-0 transition-opacity",
                    ground,
                    !on && "opacity-40"
                  )}
                >
                  <ProductArt
                    name={art}
                    className="absolute inset-0 size-full p-1.5"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{name}</span>
                  <span className="mt-1 flex items-baseline gap-2 tabular-nums">
                    <span
                      className={cn(
                        "truncate",
                        on
                          ? "text-muted-foreground line-through"
                          : "headline text-2xl leading-none text-nowrap!"
                      )}
                    >
                      {before}
                    </span>
                    {on && (
                      <span className="truncate headline text-2xl leading-none text-nowrap!">
                        {after}
                      </span>
                    )}
                    {!ready && (
                      <span className="text-xs text-muted-foreground">
                        Not changed yet
                      </span>
                    )}
                  </span>
                </span>
                <Switch
                  id={`${id}-${key}`}
                  checked={on}
                  disabled={!ready}
                  onCheckedChange={() =>
                    onEdit({
                      skipped: on
                        ? [...sale.skipped, key]
                        : sale.skipped.filter((entry) => entry !== key),
                    })
                  }
                />
              </label>
            </li>
          )
        })}
      </ul>
    </Stage>
  )
}
