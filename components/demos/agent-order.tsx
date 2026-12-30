"use client"

import { HouseIcon, PackageIcon, TruckIcon, WarehouseIcon } from "lucide-react"
import { useState } from "react"

import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import type { WorkOf } from "./agent-runs"
import { data } from "./data"
import { money } from "./format"
import { Initials, StatusBadge } from "./parts"

const order = data.orders.find(({ id }) => id === data.conversation.order)!
const ITEMS = [
  {
    name: "Ribbed pasta bowl",
    price: 24,
    tile: "bg-primary-3 text-primary-12",
  },
  {
    name: "Enamel stockpot",
    price: 96,
    tile: "bg-secondary text-secondary-foreground",
  },
]

/** Stops on a 100 by 40 map. */
const STOPS = [
  { x: 8, y: 30, Icon: PackageIcon, day: "Oct 10", text: "Left Fernhill" },
  {
    x: 36,
    y: 9,
    Icon: TruckIcon,
    day: "Oct 14",
    text: "Missed its connection at night",
  },
  {
    x: 64,
    y: 28,
    Icon: WarehouseIcon,
    day: "Today",
    text: "At the city depot since 7 AM",
  },
  { x: 91, y: 10, Icon: HouseIcon, day: "Tomorrow", text: "" },
]
const HERE = 2
const ROAD = "M8 30C20 30 22 9 36 9S50 28 64 28 78 10 91 10"

/** The parcel's way home. What the customer asks for shows up here. */
export function OrderResult({ work }: { work: WorkOf<"order"> }) {
  const [stop, setStop] = useState(STOPS.length - 1)
  const { day, text } = STOPS[stop]
  const notes = [
    ["Delivery", `Tomorrow ${work.slot}`],
    ["Driver's note", work.note],
    ["Card", work.card || "None"],
  ]
  return (
    <div className="flex min-h-full flex-col gap-3">
      <section className="flex min-h-88 flex-[2] flex-col rounded-xl bg-primary p-4 text-sm text-primary-foreground @2xl:p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-medium tabular-nums">Order {order.id}</h3>
          <span className="rounded-4xl bg-background">
            <StatusBadge status={order.status} />
          </span>
        </div>
        <p
          key={day}
          className="mt-2 headline text-6xl leading-none transition-opacity duration-200 @sm/result:text-7xl starting:opacity-0"
        >
          {day}
        </p>
        <p className="mt-1.5 text-base font-medium">{text || work.slot}</p>
        <div className="relative mt-auto aspect-[100/40] w-full">
          <svg
            viewBox="0 0 100 40"
            aria-hidden
            className="absolute inset-0 size-full fill-none"
            strokeLinecap="round"
          >
            <path
              d={ROAD}
              strokeWidth="3"
              className="stroke-primary-foreground/30"
            />
            {/* 64 of 100: as far as the parcel has come. */}
            <path
              d={ROAD}
              pathLength={100}
              strokeWidth="3"
              strokeDasharray="67 100"
              className="stroke-primary-foreground"
            />
          </svg>
          <ol>
            {STOPS.map(({ x, y, Icon, day, text }, index) => (
              <li key={day}>
                <button
                  type="button"
                  aria-pressed={index === stop}
                  aria-label={`${day}: ${text || work.slot}`}
                  onClick={() => setStop(index)}
                  onPointerEnter={() => setStop(index)}
                  style={{ left: `${x}%`, top: `${y * 2.5}%` }}
                  className={cn(
                    "absolute -mt-5 -ml-5 grid size-10 press place-items-center rounded-full border-3 outline-none [--press:0.9] focus-visible:ring-3 focus-visible:ring-primary-foreground/60",
                    index === HERE
                      ? "border-highlight bg-highlight text-highlight-foreground"
                      : index < HERE
                        ? "border-primary-foreground bg-primary-foreground text-(color:--primary)"
                        : "border-primary-foreground bg-primary",
                    index === stop &&
                      "outline-2 outline-offset-2 outline-primary-foreground"
                  )}
                >
                  <Icon aria-hidden className="size-4.5" />
                  <span
                    className={cn(
                      "absolute top-full mt-2 text-xs whitespace-nowrap text-primary-foreground",
                      index === stop && "font-semibold"
                    )}
                  >
                    {day}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <ul className="grid min-h-36 flex-1 grid-cols-2 gap-3">
        {ITEMS.map(({ name, price, tile }) => (
          <li
            key={name}
            className={cn(
              "relative isolate flex flex-col justify-end overflow-hidden rounded-xl p-3 text-sm",
              tile
            )}
          >
            <ProductArt
              name={name}
              className="absolute top-2 right-2 -z-10 h-[62%]"
            />
            <span className="headline text-3xl leading-none tabular-nums">
              {money(price)}
            </span>
            <span className="mt-1 truncate font-medium">{name}</span>
          </li>
        ))}
      </ul>
      <section className="rounded-xl border bg-card p-4 text-sm text-card-foreground">
        <div className="flex items-center gap-3">
          <Initials>{data.conversation.initials}</Initials>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{order.customer}</p>
            <p className="truncate text-xs text-muted-foreground">
              {order.email}
            </p>
          </div>
          <p className="headline text-3xl leading-none tabular-nums">
            {money(order.total)}
          </p>
        </div>
        <dl className="mt-3 grid gap-1.5 border-t pt-3">
          {notes.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{label}</dt>
              <dd
                key={value}
                className="truncate font-medium transition-[opacity,translate] duration-250 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
