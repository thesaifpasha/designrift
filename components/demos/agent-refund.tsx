"use client"

import { CheckIcon } from "lucide-react"
import { useState } from "react"

import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import type { WorkOf } from "./agent-runs"
import { count, money, shortDate } from "./format"

const PRICE = 18
const BATCH = 24
const CUSTOMERS = [
  { name: "Kole Konopelski", mugs: 4 },
  { name: "Verona Boyer", mugs: 3 },
  { name: "Clair Beer", mugs: 2 },
  { name: "Deja Jones", mugs: 2 },
  { name: "Coty Miller", mugs: 2 },
  { name: "Myah Boyle", mugs: 1 },
]
/** Whose mug it is, one entry per mug. The rest never shipped. */
const OWNERS = CUSTOMERS.flatMap(({ name, mugs }) =>
  Array<string>(mugs).fill(name)
)

/** Batch 40, mug by mug. Point at a mug or a name to see who had which. */
export function RefundResult({ work }: { work: WorkOf<"refund"> }) {
  const [active, setActive] = useState<string | null>(null)
  const shown = CUSTOMERS.find(({ name }) => name === active)
  const mugs = shown?.mugs ?? OWNERS.length
  return (
    <div
      className="flex min-h-full flex-col gap-3"
      onPointerLeave={() => setActive(null)}
    >
      <section className="relative isolate flex min-h-56 flex-1 flex-col justify-end overflow-hidden rounded-xl bg-primary p-4 text-sm text-primary-foreground @2xl:p-5">
        <span
          aria-hidden
          className="absolute -top-4 -right-6 -z-10 grid size-60 place-items-center rounded-full bg-primary-foreground/20"
        >
          <ProductArt name="Stoneware mug" className="size-44" />
        </span>
        <p className="headline text-7xl leading-none tabular-nums @sm/result:text-8xl">
          {money(mugs * PRICE)}
        </p>
        <h3 className="mt-2 font-medium">
          {shown ? shown.name : work.done ? "Refunded today" : "To refund"},{" "}
          {count(mugs)} {mugs === 1 ? "mug" : "mugs"}
        </h3>
      </section>
      <section className="rounded-xl border border-primary-6 bg-primary-3 p-3 text-sm text-primary-12">
        <h3 className="flex justify-between gap-3 px-1 font-semibold">
          Batch 40
          <span className="font-medium">10 of {BATCH} never shipped</span>
        </h3>
        <div aria-hidden className="mt-2 grid grid-cols-8 gap-1.5">
          {Array.from({ length: BATCH }, (_, index) => {
            const owner = OWNERS[index]
            return (
              <span
                key={index}
                onPointerEnter={() => setActive(owner ?? null)}
                className={cn(
                  "grid aspect-square max-h-14 w-full place-items-center rounded-md transition-[background-color,opacity]",
                  !owner
                    ? "border border-dashed border-primary-7 opacity-50"
                    : active === owner
                      ? "bg-highlight"
                      : "bg-card",
                  owner && active && active !== owner && "opacity-40"
                )}
              >
                <ProductArt name="Stoneware mug" className="size-4/5" />
              </span>
            )
          })}
        </div>
      </section>
      <ul className="grid grid-cols-2 gap-2">
        {CUSTOMERS.map(({ name, mugs }) => (
          <li key={name}>
            <button
              type="button"
              aria-pressed={active === name}
              onPointerEnter={() => setActive(name)}
              onClick={() => setActive(name)}
              onFocus={() => setActive(name)}
              onBlur={() => setActive(null)}
              className="flex h-12 w-full press items-center gap-2 rounded-xl border bg-card px-3 text-left text-sm text-card-foreground outline-none [--press:0.985] hover:border-border-hover focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-highlight aria-pressed:bg-highlight aria-pressed:text-highlight-foreground"
            >
              {work.done && (
                <CheckIcon aria-label="Refunded" className="size-4 shrink-0" />
              )}
              <span className="min-w-0 flex-1 truncate font-medium">
                {name}
              </span>
              <span className="font-semibold tabular-nums">
                {money(mugs * PRICE)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const WEAVES = [
  { name: "Plain", sets: 24, tile: "bg-primary-3 text-primary-12" },
  { name: "Striped", sets: 18, tile: "bg-highlight text-highlight-foreground" },
  { name: "Checked", sets: 18, tile: "bg-invert text-invert-foreground" },
]
const SETS = WEAVES.reduce((sum, { sets }) => sum + sets, 0)
const COST = 18
const PER_DAY = 36 / 28
const ARRIVES = 7

/** Sets on the shelf per day, from today until the new ones run out. */
const SHELF = Array.from({ length: 54 }, (_, day) => ({
  date: new Date(Date.UTC(2026, 9, 15 + day)).toISOString(),
  sets: Math.max(
    0,
    Math.round(
      day < ARRIVES ? 5 - day * PER_DAY : SETS - (day - ARRIVES) * PER_DAY
    )
  ),
}))

/** What was ordered, and how long it lasts. */
export function PurchaseResult({ work }: { work: WorkOf<"purchase"> }) {
  const [active, setActive] = useState<number | null>(null)
  const day = active === null ? null : SHELF[active]
  return (
    <div className="flex min-h-full flex-col gap-3">
      <section className="relative isolate flex min-h-64 flex-1 flex-col justify-end overflow-hidden rounded-xl bg-secondary p-4 text-sm text-secondary-foreground @2xl:p-5">
        <ProductArt
          name="Linen napkins, set of 4"
          className="absolute -top-2 right-0 -z-10 h-[88%]"
        />
        <p className="headline text-8xl leading-[0.85] tabular-nums">{SETS}</p>
        <h3 className="mt-2 font-medium">
          sets from Porto linen, {money(SETS * COST)}
        </h3>
        <p>{work.done ? "Arrives" : "Could arrive"} on October 22</p>
      </section>
      <ul className="flex gap-2">
        {WEAVES.map(({ name, sets, tile }) => (
          <li
            key={name}
            className={cn("min-w-0 rounded-xl p-3 text-sm", tile)}
            style={{ flexGrow: sets, flexBasis: 0 }}
          >
            <span className="headline text-3xl leading-none tabular-nums">
              {sets}
            </span>
            <span className="mt-1 block truncate font-medium">{name}</span>
          </li>
        ))}
      </ul>
      <section className="flex min-h-60 flex-1 flex-col rounded-xl bg-primary p-4 text-sm text-primary-foreground">
        <h3 className="flex justify-between gap-3 font-medium">
          {day ? shortDate(day.date) : "On the shelf until December"}
          <span className="tabular-nums">
            {day ? `${day.sets} sets` : "5 sets today"}
          </span>
        </h3>
        <div
          role="img"
          aria-label="Stock per day: empty from October 19, full again on October 22, gone in early December"
          onPointerLeave={() => setActive(null)}
          className="relative mt-3 flex-1"
        >
          <div className="absolute inset-0 -mx-px flex">
            {SHELF.map(({ date, sets }, index) => (
              <span
                key={date}
                onPointerEnter={() => setActive(index)}
                className="flex h-full flex-1 items-end px-px"
              >
                <span
                  className={cn(
                    "min-h-1 w-full rounded-t-sm transition-colors",
                    active === null || active === index
                      ? "bg-primary-foreground"
                      : "bg-primary-foreground/50"
                  )}
                  style={{ height: `${(sets / SETS) * 100}%` }}
                />
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
