"use client"

import { useState } from "react"

import { ProductArt } from "@/components/graphics/products"

import { data } from "./data"
import { shortDate } from "./format"
import { type Currency, type Shop } from "./settings-data"
import { Panel, Segments, ShopLogo } from "./settings-parts"

/** FH-14693, one paper globe lamp for Clair Beer. */
const ORDER = data.orders.find(({ id }) => id === "FH-14693") ?? data.orders[0]

/** Prices keep their number. Only the currency around it changes. */
const price = (value: number, currency: Currency) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value)

/** Widths of the bars, read from the order number. */
const BARS = [...`${ORDER.id}${ORDER.id}`].flatMap((letter) => {
  const code = letter.charCodeAt(0)
  return [1 + (code % 3), 1 + ((code >> 2) % 3), 1 + ((code >> 4) % 2)]
})

function Address({ shop }: { shop: Shop }) {
  return (
    <>
      <span className="block truncate">{shop.street || "Street"}</span>
      <span className="block truncate">
        {shop.city || "City"}, {shop.state} {shop.zip}
      </span>
    </>
  )
}

function ParcelLabel({ shop }: { shop: Shop }) {
  return (
    <div className="flex flex-1 flex-col rounded-lg bg-card text-card-foreground">
      <div className="flex items-center gap-3 p-3">
        <ShopLogo shop={shop} className="size-12" />
        <p className="min-w-0 text-xs">
          <span className="block truncate text-sm font-semibold">
            {shop.name || "No name"}
          </span>
          <Address shop={shop} />
        </p>
      </div>
      <div className="flex flex-1 items-center justify-between gap-2 border-y-2 border-foreground p-3">
        <div className="min-w-0">
          <p className="text-xs">To</p>
          <p className="headline text-3xl leading-none">{ORDER.customer}</p>
          <p className="mt-2 text-xs">
            210 Harbor Road
            <br />
            Austin, TX 78702
          </p>
        </div>
        <ProductArt name={ORDER.product} className="-mr-1 size-24 shrink-0" />
      </div>
      <div className="p-3">
        <div aria-hidden className="flex h-14 justify-between">
          {BARS.map((width, index) => (
            <span
              key={index}
              className={index % 2 ? undefined : "bg-foreground"}
              style={{ flex: width }}
            />
          ))}
        </div>
        <p className="mt-1.5 flex justify-between text-xs font-medium tabular-nums">
          <span>{ORDER.id}</span>
          <span>1 of 1</span>
        </p>
      </div>
    </div>
  )
}

function Receipt({ shop }: { shop: Shop }) {
  return (
    <div className="flex flex-1 flex-col rounded-lg bg-card p-4 text-card-foreground">
      <div className="flex flex-col items-center text-center">
        <ShopLogo shop={shop} className="size-14" />
        <p className="mt-2 max-w-full truncate text-base font-semibold">
          {shop.name || "No name"}
        </p>
        <p className="max-w-full text-xs text-muted-foreground">
          <Address shop={shop} />
        </p>
      </div>
      <div className="my-auto border-y border-dashed border-border-hover py-3 text-xs tabular-nums">
        <p className="mb-2 flex justify-between text-muted-foreground">
          <span>{ORDER.id}</span>
          <span>{shortDate(ORDER.date)}</span>
        </p>
        <p className="flex justify-between">
          <span>{ORDER.product}</span>
          {price(ORDER.total, shop.currency)}
        </p>
        <p className="flex justify-between">
          <span>Shipping</span>
          <span>Free</span>
        </p>
      </div>
      <p className="text-xs font-medium">Total</p>
      <p className="headline text-5xl leading-none tabular-nums">
        {price(ORDER.total, shop.currency)}
      </p>
      <p className="mt-3 text-xs text-muted-foreground">
        Questions? Write to
        <span className="block truncate text-foreground">{shop.email}</span>
      </p>
    </div>
  )
}

const PAPERS = [
  { value: "label", label: "Parcel label" },
  { value: "receipt", label: "Receipt" },
] as const

/** A parcel with your label on it. It follows every key you press. */
export function LabelPanel({ shop }: { shop: Shop }) {
  const [paper, setPaper] = useState<"label" | "receipt">("label")
  return (
    <Panel
      spot="label"
      className="flex flex-col gap-3 border-primary-6 bg-primary-3 text-primary-12"
    >
      <Segments
        tone="tint"
        label="Preview"
        options={[...PAPERS]}
        value={paper}
        onValueChange={setPaper}
      />
      <div className="relative flex min-h-96 flex-1 flex-col overflow-hidden rounded-xl bg-chart-2 px-4 py-8">
        <span
          aria-hidden
          className="absolute inset-y-0 left-1/2 w-14 -translate-x-1/2 bg-primary"
        />
        <div className="relative my-auto flex min-h-88 flex-col">
          {paper === "label" ? (
            <ParcelLabel shop={shop} />
          ) : (
            <Receipt shop={shop} />
          )}
        </div>
      </div>
    </Panel>
  )
}
