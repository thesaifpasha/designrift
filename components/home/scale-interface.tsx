"use client"

import { CheckIcon } from "lucide-react"
import { use, useState } from "react"

import { cn } from "@/lib/utils"

import { SCALE, XrayContext, looksHovered, usePart } from "./scale-parts"
import { Wires } from "./scale-wires"

const BOXES = [
  { name: "Small", size: "20 × 15 cm", price: 6, full: 0.96 },
  { name: "Medium", size: "30 × 20 cm", price: 9, full: 0.7 },
  { name: "Large", size: "45 × 30 cm", price: 14, full: 0.45 },
]
const FIELDS = [
  { label: "City", value: "Portland" },
  { label: "Zip code", value: "97205" },
  { label: "Door", value: "4B" },
]
const BOWLS = 48

/** Drawn in ink, not in the theme's color, so it can't be mistaken for a step. */
const MARK = "outline-[1.5px] outline-offset-3 outline-foreground"
const STEPPED_BACK = "border-border bg-background text-muted-foreground"

/** For words that use no step. */
function useInk() {
  const { steps } = use(XrayContext)
  return cn("transition-colors", steps.length > 0 && "text-muted-foreground")
}

/** An order at a homeware shop, colored with nothing but the 12 steps. */
export function Interface({
  box,
  onBox,
  field,
  onField,
}: {
  box: number
  onBox: (box: number) => void
  field: number
  onField: (field: number) => void
}) {
  const page = usePart("page")
  const ink = useInk()

  return (
    <div
      {...page.attributes}
      className={cn(
        "relative isolate grid gap-3 rounded-2xl border p-3 text-sm transition-colors lg:grid-cols-3 lg:gap-6 lg:p-5",
        page.shows(1) ? "bg-primary-1" : "bg-background",
        page.marked && MARK
      )}
    >
      <Wires />

      <Card>
        <div className="flex items-center justify-between">
          <Title>Box</Title>
          <span className={ink}>
            <span className="tabular-nums">
              {Math.round(BOXES[box].full * 100)}%
            </span>{" "}
            full
          </span>
        </div>
        <div
          role="radiogroup"
          aria-label="Box"
          className="mt-3 grid grid-cols-3 gap-2 lg:mt-5 lg:grid-cols-1"
        >
          {BOXES.map(({ name, size }, i) => (
            <Row
              key={name}
              id={`box-${i}`}
              name={name}
              size={size}
              chosen={i === box}
              hovered={i === looksHovered(box)}
              onChoose={() => onBox(i)}
            />
          ))}
        </div>
        <Meter value={BOXES[box].full} />
      </Card>

      <div
        data-column
        className="relative z-2 px-3 lg:border lg:border-transparent lg:px-10 lg:py-5"
      >
        <div className="flex items-center justify-between max-lg:hidden">
          <Title>Delivery</Title>
          <Tag>2 days</Tag>
        </div>
        <div className="grid grid-cols-3 gap-2 lg:mt-5 lg:grid-cols-1">
          {FIELDS.map(({ label, value }, i) => (
            <Field
              key={label}
              id={`field-${i}`}
              label={label}
              value={value}
              chosen={i === field}
              hovered={i === looksHovered(field)}
              onChoose={() => onField(i)}
            />
          ))}
        </div>
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <Title>Order 1042</Title>
          <Tag>Paid</Tag>
        </div>
        <div className="mt-3 lg:mt-5">
          <Line count={2} name="Stoneware bowl" price={BOWLS} />
          <Divider />
          <Line
            count={1}
            name={`${BOXES[box].name} box`}
            price={BOXES[box].price}
          />
          <Divider />
        </div>
        <div
          className={cn("mt-1 flex items-center justify-between lg:mt-5", ink)}
        >
          Total
          <Total value={BOWLS + BOXES[box].price} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:mt-5 lg:gap-3">
          <Solid id="print" label="Print label" done="Printed" />
          <Solid id="ship" label="Ship order" done="Shipped" hovered />
        </div>
      </Card>
    </div>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  const { shows, marked, attributes } = usePart("card")
  return (
    <div
      {...attributes}
      data-column
      className={cn(
        "rounded-xl border p-3 transition-colors lg:p-5",
        shows(2) ? "bg-primary-2" : "bg-background",
        marked && MARK
      )}
    >
      {/* Above the wires, which run over the surfaces. */}
      <div className="relative z-2">{children}</div>
    </div>
  )
}

function Title({ children }: { children: React.ReactNode }) {
  const { shows, attributes } = usePart("title")
  return (
    <p
      {...attributes}
      data-wired="text"
      className={cn(
        "text-lg leading-6 font-semibold tracking-tight transition-colors",
        shows(12) ? "text-primary-12" : "text-muted-foreground"
      )}
    >
      {children}
    </p>
  )
}

function Tag({ children }: { children: React.ReactNode }) {
  const { shows, marked, attributes } = usePart("tag")
  return (
    <span
      {...attributes}
      className={cn(
        "flex h-6 items-center rounded-md border px-2 text-xs font-medium transition-colors",
        shows(3) ? "border-transparent bg-primary-3" : STEPPED_BACK,
        shows(12) ? "text-primary-12" : "text-muted-foreground",
        marked && MARK
      )}
    >
      {children}
    </span>
  )
}

function Row({
  id,
  name,
  size,
  chosen,
  hovered,
  onChoose,
}: {
  id: string
  name: string
  size: string
  chosen: boolean
  hovered: boolean
  onChoose: () => void
}) {
  const { uses, looked, shows, marked, attributes } = usePart(id)
  const [shade] = uses
  return (
    <label
      {...attributes}
      className={cn(
        "relative flex press cursor-pointer items-center rounded-lg border px-2.5 py-2.5 ring-primary-8 has-focus-visible:ring-2 lg:h-14 lg:px-3",
        shows(shade)
          ? ["border-transparent text-foreground", SCALE[shade - 1].fill]
          : STEPPED_BACK,
        marked && MARK
      )}
    >
      <input
        type="radio"
        name="scale-box"
        checked={chosen}
        onChange={onChoose}
        className="sr-only"
      />
      <span className="font-medium">{name}</span>
      <span className="ml-auto tabular-nums max-lg:hidden">{size}</span>
      <CheckIcon
        aria-hidden
        className={cn(
          "ml-auto size-4 transition-opacity lg:ml-3",
          !chosen && "opacity-0"
        )}
      />
      <Ghost shown={hovered && !looked} faded={!shows(4)} />
    </label>
  )
}

function Meter({ value }: { value: number }) {
  const { shows, marked, attributes } = usePart("meter")
  return (
    <div
      {...attributes}
      aria-hidden
      className={cn(
        "mt-3 h-2 overflow-hidden rounded-sm bg-border lg:mt-5",
        marked && MARK
      )}
    >
      <div
        style={{ transform: `scaleX(${value})` }}
        className={cn(
          "h-full origin-left ease-in-out motion-safe:transition-[transform,background-color] motion-safe:duration-250",
          shows(9) ? "bg-primary-9" : "bg-border-hover"
        )}
      />
    </div>
  )
}

function Field({
  id,
  label,
  value,
  chosen,
  hovered,
  onChoose,
}: {
  id: string
  label: string
  value: string
  chosen: boolean
  hovered: boolean
  onChoose: () => void
}) {
  const { uses, looked, shows, marked, attributes } = usePart(id)
  const [shade] = uses
  const border = shade === 8 ? "border-primary-8" : "border-primary-7"
  return (
    <label className="relative block">
      <span className={useInk()}>{label}</span>
      {/* No on-screen keyboard: it would cover the bars that answer. */}
      <input
        {...attributes}
        defaultValue={value}
        inputMode="none"
        autoComplete="off"
        onFocus={onChoose}
        className={cn(
          "mt-1 h-10 w-full rounded-md border px-3 text-base ring-primary-8 transition-[color,border-color,box-shadow] focus-visible:ring-2 lg:h-8 lg:text-sm",
          shows(shade)
            ? ["bg-background text-foreground", border]
            : STEPPED_BACK,
          chosen && shows(8) && "ring-2",
          marked ? MARK : "outline-none"
        )}
      />
      <Ghost shown={hovered && !looked} faded={!shows(8)} />
    </label>
  )
}

function Line({
  count,
  name,
  price,
}: {
  count: number
  name: string
  price: number
}) {
  const { shows, marked, attributes } = usePart("count")
  return (
    <div className={cn("flex items-center gap-3", useInk())}>
      <span
        {...attributes}
        className={cn(
          "grid h-6 w-8 place-items-center rounded-sm border text-xs tabular-nums transition-colors",
          shows(7) ? "border-primary-7 bg-background" : STEPPED_BACK,
          marked && MARK
        )}
      >
        {count}×
      </span>
      {name}
      <span className="ml-auto tabular-nums">${price.toFixed(2)}</span>
    </div>
  )
}

function Divider() {
  const { shows, marked, attributes } = usePart("divider")
  // One pixel is hard to hit, so its surroundings count too.
  return (
    <div data-part={attributes["data-part"]} className="py-1.5 lg:py-3">
      <div
        data-uses={attributes["data-uses"]}
        className={cn("h-px", marked && MARK)}
      >
        <div
          className={cn(
            "h-full ease-out motion-safe:transition-[background-color,scale] motion-safe:duration-200",
            shows(6) ? "bg-primary-6" : "bg-border",
            marked && "scale-y-400"
          )}
        />
      </div>
    </div>
  )
}

/** Large, because step 11 only promises to be readable at this size. */
function Total({ value }: { value: number }) {
  const { shows, attributes } = usePart("accent")
  return (
    <span
      {...attributes}
      data-wired="text"
      className={cn(
        "text-2xl leading-none font-semibold tracking-tight tabular-nums transition-colors lg:text-4xl",
        shows(11) ? "text-primary-11" : "text-muted-foreground"
      )}
    >
      ${value.toFixed(2)}
    </span>
  )
}

function Solid({
  id,
  label,
  done,
  hovered = false,
}: {
  id: string
  label: string
  done: string
  hovered?: boolean
}) {
  const { uses, looked, shows, marked, attributes } = usePart(id)
  const [isDone, setDone] = useState(false)
  const shade = uses.includes(10) ? 10 : 9
  return (
    <button
      {...attributes}
      type="button"
      onClick={() => setDone(!isDone)}
      className={cn(
        "relative flex h-10 press items-center justify-center gap-1.5 rounded-md border font-medium ring-primary-8 focus-visible:ring-2",
        shows(shade)
          ? [
              "border-transparent text-primary-foreground",
              SCALE[shade - 1].fill,
            ]
          : STEPPED_BACK,
        marked ? MARK : "outline-none"
      )}
    >
      {isDone && <CheckIcon aria-hidden className="size-4" />}
      {isDone ? done : label}
      <Ghost shown={hovered && !looked} faded={!shows(10)} />
    </button>
  )
}

/** Stands in for a pointer on whatever is shown as hovered. A real one replaces it. */
function Ghost({ shown, faded }: { shown: boolean; faded: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className={cn(
        "pointer-events-none absolute right-3 -bottom-2 size-5 fill-foreground stroke-background transition-opacity",
        !shown ? "opacity-0" : faded && "opacity-30"
      )}
    >
      <path d="M4 2.5v14l3.8-3.4 2.4 5 2.6-1.2-2.4-4.9 5.1-.4z" />
    </svg>
  )
}
