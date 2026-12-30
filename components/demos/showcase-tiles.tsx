"use client"

import { CheckIcon, StarIcon, TruckIcon } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { growth, money, shortDate, shortMoney } from "./format"
import { Initials, PRIMARY, SECONDARY } from "./parts"

/** Looping motion rests while the board is still. */
export const LOOP = "in-data-still:[animation-play-state:paused]!"

export function Tile({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-xl border bg-card p-4 text-sm text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

const DAYS = data.revenue.slice(-30)
const BEST = Math.max(...DAYS.map((day) => day.revenue))
const REVENUE = DAYS.reduce((total, day) => total + day.revenue, 0)
const BEFORE = DAYS.reduce((total, day) => total + day.previous, 0)

/** Point at a bar to read that day. */
export function RevenueTile({ className }: { className?: string }) {
  const [day, setDay] = useState<(typeof DAYS)[number] | null>(null)
  return (
    <Tile
      className={cn(
        "flex flex-col border-primary bg-primary text-primary-foreground @2xl:p-5",
        className
      )}
    >
      <div className="flex justify-between gap-4 font-medium">
        <h3>{day ? shortDate(day.date) : "Revenue, last 30 days"}</h3>
        <p className="tabular-nums">
          {day ? growth(day.revenue, day.previous) : growth(REVENUE, BEFORE)}
        </p>
      </div>
      <p className="mt-1 headline text-6xl leading-none tabular-nums @2xl:text-7xl">
        {money(day ? day.revenue : REVENUE)}
      </p>
      <div
        role="img"
        aria-label="Revenue per day, highest on Sundays"
        onPointerLeave={() => setDay(null)}
        className="relative mt-4 min-h-18 flex-1"
      >
        <div className="absolute inset-0 -mx-0.5 flex">
          {DAYS.map((entry) => (
            <span
              key={entry.date}
              onPointerEnter={() => setDay(entry)}
              className="group/bar flex h-full flex-1 items-end px-0.5"
            >
              <span
                className={cn(
                  "w-full rounded-t-sm transition-colors group-hover/bar:bg-primary-foreground",
                  entry.revenue > BEST * 0.82
                    ? "bg-primary-foreground"
                    : entry.revenue > BEST * 0.66
                      ? "bg-primary-foreground/60"
                      : "bg-primary-foreground/30"
                )}
                style={{ height: `${(entry.revenue / BEST) * 100}%` }}
              />
            </span>
          ))}
        </div>
      </div>
    </Tile>
  )
}

export function SaleTile({
  range,
  className,
}: {
  range: [string, string] | null
  className?: string
}) {
  const [live, setLive] = useState(false)
  return (
    <Tile
      className={cn(
        "flex flex-col border-transparent bg-aurora text-highlight-foreground",
        className
      )}
    >
      <h3 className="text-xl font-semibold tracking-tight">
        <span className="block headline text-7xl leading-none">20%</span>
        off every lamp
      </h3>
      <p className="mt-0.5 font-medium">
        {range
          ? `${shortDate(range[0])} to ${shortDate(range[1])}`
          : "Pick the days in the calendar"}
      </p>
      <Button
        aria-pressed={live}
        onClick={() => setLive(!live)}
        className="mt-auto w-fit bg-highlight-foreground px-3.5 text-highlight hover:bg-highlight-foreground/90 active:bg-highlight-foreground/80"
      >
        {live && <CheckIcon data-icon="inline-start" />}
        {live ? "Sale is on" : "Start the sale"}
      </Button>
    </Tile>
  )
}

const CATEGORIES = (
  [
    ["ceramics", "Ceramics", "bg-chart-1"],
    ["linen", "Linen", "bg-chart-2"],
    ["lamps", "Lamps", "bg-chart-3"],
    ["kitchen", "Kitchen", "bg-chart-4"],
    ["gifts", "Gifts", "bg-chart-5"],
  ] as const
).map(([id, label, fill]) => ({
  label,
  fill,
  total: data.weekly.reduce((sum, week) => sum + week[id], 0),
}))

/** Point at a bar to read its exact amount. */
export function CategoryTile({ className }: { className?: string }) {
  const [active, setActive] = useState<string | null>(null)
  const shown = CATEGORIES.find(({ label }) => label === active)
  return (
    <Tile className={cn("flex flex-col", className)}>
      <h3 className="flex justify-between font-semibold">
        {shown?.label ?? "Best categories"}
        {shown && <span className="tabular-nums">{money(shown.total)}</span>}
      </h3>
      <ul
        className="mt-3 flex min-h-36 flex-1 gap-2"
        onPointerLeave={() => setActive(null)}
      >
        {CATEGORIES.map(({ label, fill, total }) => (
          <li
            key={label}
            onPointerEnter={() => setActive(label)}
            className={cn(
              "flex min-w-0 flex-1 flex-col items-center gap-1 text-[0.6875rem] transition-opacity",
              active && active !== label && "opacity-40"
            )}
          >
            <span className="flex w-full flex-1 flex-col justify-end gap-1 text-center font-medium tabular-nums">
              {shortMoney(total).replace(/\.\d/, "")}
              <span
                className={cn("rounded-[min(var(--radius-sm),0.5rem)]", fill)}
                style={{ height: `${(total / CATEGORIES[0].total) * 82}%` }}
              />
            </span>
            <span className="text-muted-foreground">{label}</span>
          </li>
        ))}
      </ul>
    </Tile>
  )
}

const CHANNEL_TOTAL = data.channels.reduce(
  (sum, { revenue }) => sum + revenue,
  0
)
const CHANNELS = data.channels.map((channel, index) => ({
  ...channel,
  color: `var(--chart-${index + 1})`,
  share: (channel.revenue / CHANNEL_TOTAL) * 100,
  start:
    (data.channels
      .slice(0, index)
      .reduce((sum, { revenue }) => sum + revenue, 0) /
      CHANNEL_TOTAL) *
    100,
}))

/** Tiles on the third step of the color are tinted on white pages too. */
export function ChannelTile() {
  const [active, setActive] = useState(CHANNELS[0].id)
  const share = CHANNELS.find(({ id }) => id === active)?.share ?? 0
  return (
    <Tile className="flex flex-1 items-center gap-4 border-primary-6 bg-primary-3 text-primary-12">
      <div className="relative size-22 shrink-0">
        <svg viewBox="0 0 36 36" aria-hidden className="size-full -rotate-90">
          {CHANNELS.map((channel) => (
            <circle
              key={channel.id}
              cx="18"
              cy="18"
              r="15"
              fill="none"
              pathLength={100}
              stroke={channel.color}
              strokeWidth="5.5"
              strokeDasharray={`${channel.share - 1.5} 100`}
              strokeDashoffset={-channel.start}
              onPointerEnter={() => setActive(channel.id)}
              className={cn(
                "pointer-events-[stroke] transition-opacity",
                channel.id !== active && "opacity-75"
              )}
            />
          ))}
        </svg>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 grid place-items-center text-base font-semibold tabular-nums"
        >
          {Math.round(share)}%
        </span>
      </div>
      <ul className="min-w-0 flex-1 text-xs">
        {CHANNELS.map((channel) => (
          <li
            key={channel.id}
            onPointerEnter={() => setActive(channel.id)}
            className={cn(
              "flex items-center gap-1.5 py-px",
              channel.id === active && "font-semibold"
            )}
          >
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ background: channel.color }}
            />
            <span className="flex-1 truncate">{channel.label}</span>
            <span className="tabular-nums">{Math.round(channel.share)}%</span>
          </li>
        ))}
      </ul>
    </Tile>
  )
}

const PLANS = [
  { value: "studio", name: "Studio", text: "Free, 50 orders a month" },
  { value: "shop", name: "Shop", text: "$29, unlimited orders" },
]

export function PlanTile() {
  return (
    <RadioGroup aria-label="Plan" defaultValue="shop" className="gap-2">
      {PLANS.map(({ value, name, text }) => (
        <FieldLabel
          key={value}
          className="press bg-card [--press:0.985] hover:border-border-hover has-data-checked:border-primary has-data-checked:bg-accent has-data-checked:text-accent-foreground has-data-checked:inset-ring has-data-checked:inset-ring-primary has-[>[data-slot=field]]:rounded-lg *:data-[slot=field]:px-4 *:data-[slot=field]:py-3 dark:has-data-checked:border-primary dark:has-data-checked:bg-accent"
        >
          <Field orientation="horizontal">
            <FieldContent className="gap-0.5">
              <FieldTitle>{name}</FieldTitle>
              <FieldDescription className="text-xs">{text}</FieldDescription>
            </FieldContent>
            <RadioGroupItem value={value} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  )
}

const DELIVERY = ["Standard", "Express", "Pickup"]

/** The marker slides, so you can see where the choice went. */
function DeliveryPicker() {
  const [choice, setChoice] = useState("Express")
  return (
    <ToggleGroup
      aria-label="Delivery"
      size="sm"
      spacing={0}
      deselectable={false}
      value={[choice]}
      onValueChange={([value]) => setChoice(value)}
      className="relative w-full rounded-lg bg-muted p-1"
    >
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-md bg-primary transition-transform duration-200 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateX(${DELIVERY.indexOf(choice) * 100}%)` }}
      />
      {DELIVERY.map((name) => (
        <ToggleGroupItem
          key={name}
          value={name}
          className="relative h-7 flex-1 press rounded-md! bg-transparent! px-1! text-xs aria-pressed:text-primary-foreground"
        >
          {name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export function ControlsTile({ className }: { className?: string }) {
  const [level, setLevel] = useState(24)
  return (
    <Tile className={cn("flex flex-col justify-between gap-3", className)}>
      <DeliveryPicker />
      <Field orientation="horizontal">
        <FieldLabel>Shop is open</FieldLabel>
        <Switch defaultChecked />
      </Field>
      <Field orientation="horizontal">
        <FieldLabel>Gift wrapping</FieldLabel>
        <Switch defaultChecked />
      </Field>
      <Field orientation="horizontal">
        <Checkbox defaultChecked />
        <FieldLabel>Email receipts</FieldLabel>
      </Field>
      <Field className="gap-2.5">
        <div className="flex justify-between">
          <FieldLabel>Low stock at</FieldLabel>
          <span className="text-muted-foreground tabular-nums">{level}</span>
        </div>
        <Slider
          max={40}
          value={[level]}
          onValueChange={(value) => setLevel([value].flat()[0])}
          className="[&_[data-slot=slider-thumb]]:bg-background"
        />
      </Field>
      <Progress value={75} className="gap-2">
        <ProgressLabel>Packed today</ProgressLabel>
        <ProgressValue />
      </Progress>
    </Tile>
  )
}

export function ActionsTile() {
  const [saved, setSaved] = useState(false)
  return (
    <Tile className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          aria-pressed={saved}
          className={cn(PRIMARY, "w-18")}
          onClick={() => setSaved(!saved)}
        >
          {saved && <CheckIcon data-icon="inline-start" />}
          {saved ? "Saved" : "Save"}
        </Button>
        <Button variant="secondary" className={SECONDARY}>
          Share
        </Button>
        <Button variant="outline">Preview</Button>
        <Button className="bg-highlight text-highlight-foreground hover:bg-highlight-hover active:bg-highlight-active">
          Promote
        </Button>
        <Button variant="destructive">Delete</Button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Badge className="bg-success text-success-foreground">Shipped</Badge>
        <Badge className="bg-warning text-warning-foreground">Packing</Badge>
        <Badge className="bg-info text-info-foreground">Paid</Badge>
        <Badge className="bg-destructive text-background">Late</Badge>
        <Badge className="bg-success/10 text-success">In stock</Badge>
        <Badge className="bg-destructive/10 text-destructive">Sold out</Badge>
      </div>
    </Tile>
  )
}

const STEPS = [
  { name: "Paid", detail: "Oct 13" },
  { name: "Packed", detail: "Oct 14", now: "Today" },
  { name: "On its way", detail: "Oct 15", now: "Due tomorrow" },
  { name: "Delivered", detail: "Just now", now: "Any minute" },
]

export function TrackerTile({ className }: { className?: string }) {
  const [current, setCurrent] = useState(2)
  const arrived = current === STEPS.length
  return (
    <Tile className={cn("flex flex-col", className)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold tabular-nums">Order FH-14783</h3>
        <button
          type="button"
          onClick={() => setCurrent(arrived ? 1 : current + 1)}
          className="press rounded-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {arrived ? "Start over" : "Next step"}
        </button>
      </div>
      <ol className="mt-4 flex flex-1 flex-col">
        {STEPS.map(({ name, detail, now: expected }, index) => {
          const done = index < current
          const now = index === current
          return (
            <li
              key={name}
              aria-current={now ? "step" : undefined}
              className="flex flex-1 gap-3 last:flex-none"
            >
              <span aria-hidden className="flex flex-col items-center">
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors [&_svg]:size-3.5",
                    done && "border-primary bg-primary text-primary-foreground",
                    now && "border-primary bg-accent text-accent-foreground"
                  )}
                >
                  {done && <CheckIcon strokeWidth={3} />}
                  {now && <TruckIcon />}
                </span>
                {index < STEPS.length - 1 && (
                  <span className="flex min-h-3 w-0.5 flex-1 bg-border">
                    <span
                      className={cn(
                        "w-full origin-top bg-primary transition-transform duration-250 ease-in-out motion-reduce:transition-none",
                        !done && "scale-y-0"
                      )}
                    />
                  </span>
                )}
              </span>
              <span className="flex h-7 flex-1 items-center justify-between gap-2">
                <span
                  className={
                    done || now ? "font-medium" : "text-muted-foreground"
                  }
                >
                  {name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {done ? detail : now && expected}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </Tile>
  )
}

const PEOPLE = [
  "bg-chart-1/30",
  "bg-chart-2/30",
  "bg-chart-3/30",
  "bg-chart-4/30",
  "bg-chart-5/30",
].map((tint, index) => ({ ...data.team[index], tint }))
const TAGS = ["Handmade", "Glazed", "Gift"]

export function ReviewTile() {
  const [stars, setStars] = useState(5)
  const [tags, setTags] = useState(["Handmade"])
  return (
    <Tile className="border-primary-6 bg-primary-3 text-primary-12">
      <div role="group" aria-label="Rating" className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`${value} of 5 stars`}
            aria-pressed={value === stars}
            onClick={() => setStars(value)}
            className="press rounded-sm outline-none [--press:0.9] focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <StarIcon
              className={cn(
                "size-5 transition-colors",
                value <= stars
                  ? "fill-primary-9 stroke-primary-9"
                  : "fill-primary-5 stroke-primary-5"
              )}
            />
          </button>
        ))}
      </div>
      <p className="mt-2 leading-snug font-medium">
        The glaze is even better in person.
      </p>
      <div
        role="group"
        aria-label="Tags"
        className="mt-3 flex flex-wrap gap-1.5"
      >
        {TAGS.map((tag) => {
          const on = tags.includes(tag)
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={on}
              onClick={() =>
                setTags(on ? tags.filter((t) => t !== tag) : [...tags, tag])
              }
              className={cn(
                "h-6 press rounded-4xl px-2.5 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                on
                  ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                  : "bg-primary-5 text-primary-12 hover:bg-primary-6"
              )}
            >
              {tag}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex gap-1.5">
        {PEOPLE.map(({ name, initials, tint }) => (
          <Initials
            key={name}
            label={name}
            className={cn(tint, "text-primary-12")}
          >
            {initials}
          </Initials>
        ))}
      </div>
    </Tile>
  )
}
