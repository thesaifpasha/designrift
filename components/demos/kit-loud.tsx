"use client"

import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  CheckIcon,
  ItalicIcon,
  MinusIcon,
  PlusIcon,
  UnderlineIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import type { OrderStatus } from "./data"
import { money } from "./format"
import { FOCUS, type Ground, OUTLINE, Slab, SOLID } from "./kit-parts"
import { STATUSES, StatusBadge } from "./parts"

/** One switch, as large as a tile. */
export function OpenTile() {
  const [open, setOpen] = useState(true)
  return (
    <button
      type="button"
      role="switch"
      aria-checked={open}
      aria-label="Shop is open"
      onClick={() => setOpen(!open)}
      className={cn(
        "block w-full press rounded-xl border p-4 text-left text-sm font-medium outline-none [--press:0.985] focus-visible:ring-3 focus-visible:ring-ring/50",
        open
          ? "border-primary bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active"
          : "bg-card text-card-foreground hover:border-border-hover"
      )}
    >
      <span className="block headline text-6xl leading-none">
        {open ? "Open" : "Closed"}
      </span>
      <span className="mt-1 block">
        {open ? "Orders are coming in" : "Nobody can order now"}
      </span>
      <span
        className={cn(
          "mt-5 block rounded-full border-2 p-1.5 transition-colors",
          open ? "border-primary-foreground" : "border-border-hover bg-muted"
        )}
      >
        <span
          className={cn(
            "block transition-transform duration-250 ease-in-out motion-reduce:transition-none",
            open && "translate-x-[calc(100%-5rem)]"
          )}
        >
          <span
            className={cn(
              "block size-20 rounded-full transition-colors",
              open ? "bg-primary-foreground" : "bg-foreground"
            )}
          />
        </span>
      </span>
    </button>
  )
}

const PLANS = [
  { name: "Studio", price: 0, points: ["50 orders a month", "1 person"] },
  { name: "Shop", price: 29, points: ["Unlimited orders", "10 people"] },
  { name: "Warehouse", price: 79, points: ["Several locations", "50 people"] },
]

export function PlanTile() {
  const [current, setCurrent] = useState("Shop")
  return (
    <Slab ground="highlight">
      <Tabs defaultValue="Shop" className="gap-4">
        <TabsList aria-label="Plan" className="w-full">
          {PLANS.map(({ name }) => (
            <TabsTrigger
              key={name}
              value={name}
              className="px-1 text-xs text-muted-foreground"
            >
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
        {PLANS.map(({ name, price, points }) => (
          <TabsContent key={name} value={name}>
            <p className="flex items-end gap-2 leading-tight font-medium">
              <span className="headline text-[min(6rem,36cqw)] leading-[0.85] tabular-nums">
                {money(price)}
              </span>
              <span>
                per
                <br />
                month
              </span>
            </p>
            <ul className="mt-5 grid gap-1 font-medium">
              {points.map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <CheckIcon aria-hidden className="size-4" />
                  {point}
                </li>
              ))}
            </ul>
            <Button
              size="lg"
              disabled={current === name}
              onClick={() => setCurrent(name)}
              className={cn(
                "mt-4 w-full disabled:opacity-100",
                current === name ? OUTLINE : SOLID
              )}
            >
              {current === name && <CheckIcon data-icon="inline-start" />}
              {current === name ? "Your plan" : `Switch to ${name}`}
            </Button>
          </TabsContent>
        ))}
      </Tabs>
    </Slab>
  )
}

const LOOKS: Record<OrderStatus, { ground: Ground; text: string }> = {
  paid: { ground: "info", text: "$242 arrived yesterday" },
  packing: { ground: "warning", text: "Gino wraps it right now" },
  shipped: { ground: "success", text: "On the truck to Jimmie" },
  refunded: { ground: "invert", text: "$242 went back" },
  overdue: { ground: "destructive", text: "Jimmie still owes $242" },
}

/** The tile takes the color of the status you pick. */
export function StatusTile() {
  const [status, setStatus] = useState<OrderStatus>("shipped")
  const { ground, text } = LOOKS[status]
  const label = STATUSES.find(({ value }) => value === status)?.label
  return (
    <Slab className="overflow-hidden p-0">
      <Slab ground={ground} className="rounded-none border-0 pb-5">
        <p className="font-medium tabular-nums">Order FH-14832</p>
        <p
          aria-live="polite"
          className="mt-8 headline text-[min(3.75rem,25cqw)] leading-none"
        >
          {label}
        </p>
        <p className="mt-1 font-medium">{text}</p>
      </Slab>
      <div
        role="group"
        aria-label="Status"
        className="flex flex-wrap gap-x-1.5 gap-y-2 p-4"
      >
        {STATUSES.map(({ value }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === status}
            onClick={() => setStatus(value)}
            className={cn(
              "flex press rounded-4xl ring-offset-2 ring-offset-card hover:ring-2 hover:ring-border-hover aria-pressed:ring-2 aria-pressed:ring-foreground",
              FOCUS
            )}
          >
            <StatusBadge status={value} />
          </button>
        ))}
        <span className="flex w-full gap-1.5 border-t pt-3">
          <Badge>New</Badge>
          <Badge variant="secondary">Gift</Badge>
          <Badge variant="outline">2 items</Badge>
          <Badge variant="destructive">Fragile</Badge>
        </span>
      </div>
    </Slab>
  )
}

const ALIGN = [
  { value: "left", label: "Left", icon: AlignLeftIcon },
  { value: "center", label: "Center", icon: AlignCenterIcon },
  { value: "right", label: "Right", icon: AlignRightIcon },
] as const
type Align = (typeof ALIGN)[number]["value"]
const STYLES = [
  { value: "bold", label: "Bold", icon: BoldIcon },
  { value: "italic", label: "Italic", icon: ItalicIcon },
  { value: "underline", label: "Underline", icon: UnderlineIcon },
]
const PAPER =
  "bg-background text-foreground hover:bg-accent hover:text-accent-foreground aria-pressed:bg-invert aria-pressed:text-invert-foreground"

/** A parcel label. Type on it, then style it. */
export function LabelTile() {
  const [text, setText] = useState("Fragile")
  const [size, setSize] = useState(56)
  const [styles, setStyles] = useState(["bold"])
  const [align, setAlign] = useState<Align>("left")
  return (
    <Slab ground="primary">
      <input
        aria-label="Label text"
        value={text}
        maxLength={12}
        spellCheck={false}
        onChange={(event) => setText(event.target.value)}
        className={cn(
          "h-24 w-full min-w-0 rounded-md bg-transparent font-display tracking-tight caret-primary-foreground",
          FOCUS
        )}
        style={{
          fontSize: size,
          textAlign: align,
          fontWeight: styles.includes("bold") ? 600 : 400,
          fontStyle: styles.includes("italic") ? "italic" : undefined,
          textDecorationLine: styles.includes("underline")
            ? "underline"
            : undefined,
        }}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <ToggleGroup
          multiple
          aria-label="Style"
          size="sm"
          spacing={0}
          value={styles}
          onValueChange={setStyles}
        >
          {STYLES.map(({ value, label, icon: Icon }) => (
            <ToggleGroupItem
              key={value}
              value={value}
              aria-label={label}
              className={PAPER}
            >
              <Icon />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup
          aria-label="Alignment"
          size="sm"
          spacing={0}
          deselectable={false}
          value={[align]}
          onValueChange={([value]) => setAlign(value as Align)}
        >
          {ALIGN.map(({ value, label, icon: Icon }) => (
            <ToggleGroupItem
              key={value}
              value={value}
              aria-label={label}
              className={PAPER}
            >
              <Icon />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ButtonGroup aria-label="Size">
          <Button
            variant="outline"
            size="icon-sm"
            className="bg-background text-foreground dark:bg-background"
            aria-label="Smaller"
            disabled={size <= 24}
            onClick={() => setSize(size - 8)}
          >
            <MinusIcon />
          </Button>
          <ButtonGroupText className="bg-background text-foreground tabular-nums">
            {size}
          </ButtonGroupText>
          <Button
            variant="outline"
            size="icon-sm"
            className="bg-background text-foreground dark:bg-background"
            aria-label="Larger"
            disabled={size >= 72}
            onClick={() => setSize(size + 8)}
          >
            <PlusIcon />
          </Button>
        </ButtonGroup>
      </div>
    </Slab>
  )
}

const HOLD = 900

/** Deleting takes a long press, so it can't happen by accident. */
export function HoldTile() {
  const [state, setState] = useState<"idle" | "holding" | "done" | "back">(
    "idle"
  )
  useEffect(() => {
    if (state !== "holding") return
    const timer = setTimeout(() => setState("done"), HOLD)
    return () => clearTimeout(timer)
  }, [state])
  const start = () => setState((now) => (now === "done" ? now : "holding"))
  const stop = () => setState((now) => (now === "holding" ? "idle" : now))
  const done = state === "done"
  return (
    <Slab ground="destructive">
      <p aria-live="polite" className="headline text-6xl leading-none">
        {done ? "Gone" : "Hold"}
      </p>
      <p className="mt-1 font-medium">
        {done ? "The old catalog is deleted" : "to delete the old catalog"}
      </p>
      {done ? (
        <Button
          size="lg"
          // It replaces the button that was held, so it takes over the focus.
          ref={(button: HTMLButtonElement | null) =>
            button?.focus({ preventScroll: true })
          }
          // The key may still be down. Only a new press counts.
          onKeyDown={(event) => event.repeat && event.preventDefault()}
          onClick={() => setState("back")}
          className={cn("mt-4 h-12 w-full", SOLID)}
        >
          Bring it back
        </Button>
      ) : (
        <button
          type="button"
          ref={(button) => {
            if (state === "back") button?.focus({ preventScroll: true })
          }}
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onBlur={stop}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={({ key }) => (key === " " || key === "Enter") && start()}
          onKeyUp={stop}
          className={cn(
            "relative mt-4 block h-12 w-full press touch-manipulation overflow-hidden rounded-md border-2 border-background/60 font-medium select-none hover:border-background",
            FOCUS
          )}
        >
          Delete
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 grid place-items-center bg-background text-destructive transition-[clip-path]",
              state === "holding"
                ? "duration-900 ease-linear [clip-path:inset(0)]"
                : "duration-200 ease-out [clip-path:inset(0_100%_0_0)]"
            )}
          >
            Keep holding
          </span>
        </button>
      )}
    </Slab>
  )
}
