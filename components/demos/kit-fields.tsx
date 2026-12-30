"use client"

import { XIcon } from "lucide-react"
import { useId, useState } from "react"

import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadGuide,
  type SignaturePadStroke,
  SignaturePadUndo,
} from "@/components/reui/signature-pad"
import { TimePicker, TimePickerColumns } from "@/components/reui/time-picker"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { FOCUS, RangeSlider, Slab, SOLID } from "./kit-parts"
import { CalendarTile, type SaleDays } from "./showcase-calendar"

const CODE = "481062"

export function CodeTile() {
  const [code, setCode] = useState("481")
  const full = code.length === CODE.length
  const right = code === CODE
  const wrong = full && !right
  return (
    <Slab>
      <p className="headline text-4xl leading-none">
        {right ? "Welcome back" : "Is it you?"}
      </p>
      <p className="mt-1.5 text-muted-foreground tabular-nums">
        {right
          ? `Signed in as ${data.team[0].name}`
          : "We sent 481 062 to your phone."}
      </p>
      <Field data-invalid={wrong} className="mt-4 gap-2">
        <InputOTP
          aria-label="Code"
          aria-invalid={wrong}
          value={code}
          onValueChange={setCode}
        >
          {[0, 3].map((start) => (
            <InputOTPGroup key={start} className="flex-1">
              {[0, 1, 2].map((offset) => (
                <InputOTPSlot
                  key={offset}
                  index={start + offset}
                  aria-invalid={wrong}
                  className={cn(
                    "h-11 w-auto flex-1 text-base font-semibold",
                    right && "border-success bg-success/10 dark:bg-success/30"
                  )}
                />
              ))}
            </InputOTPGroup>
          ))}
        </InputOTP>
        {wrong && <FieldError>That code is wrong. Try again.</FieldError>}
      </Field>
      <Button
        variant={right ? "outline" : "link"}
        onClick={() => setCode(right ? "" : CODE)}
        className={cn("mt-3", right ? "w-full" : "h-auto p-0")}
      >
        {right ? "Sign out" : "Paste the code"}
      </Button>
    </Slab>
  )
}

const DAY = 24 * 60 * 60 * 1000

/** The same sale as on the Overview. The days are counted for you. */
export function SaleDaysTile() {
  const [range, setRange] = useState<SaleDays>(["2026-10-14", "2026-10-22"])
  const days = range
    ? Math.round((Date.parse(range[1]) - Date.parse(range[0])) / DAY) + 1
    : 0
  return (
    <Slab ground="primary" className="p-1">
      <p className="flex items-end gap-2 p-3 pt-4 leading-tight font-medium">
        <span className="headline text-7xl leading-[0.8] tabular-nums">
          {days}
        </span>
        {days === 1 ? "day" : "days"} of
        <br />
        autumn sale
      </p>
      <CalendarTile
        range={range}
        onRangeChange={setRange}
        className="rounded-lg border-transparent p-3"
      />
    </Slab>
  )
}

/* A first stroke, so the pad shows what it is for. */
const SCRIBBLE: SignaturePadStroke[] = [
  {
    points: Array.from({ length: 44 }, (_, index) => {
      const t = index / 43
      return [
        24 + t * 150,
        62 - Math.sin(t * 19) * 26 * (1 - t * 0.75) - t * 6,
        2.2 + Math.cos(t * 19) * 0.8,
      ]
    }),
  },
]

export function SignTile() {
  const [strokes, setStrokes] = useState(SCRIBBLE)
  const [accepted, setAccepted] = useState(false)
  const empty = strokes.length === 0
  return (
    <Slab ground="highlight">
      <p className="headline text-4xl leading-none">Sign here</p>
      <SignaturePad
        value={strokes}
        onValueChange={setStrokes}
        readOnly={accepted}
        maxWidth={4}
        className="mt-3"
      >
        <SignaturePadArea
          aria-label="Signature"
          className="h-30 rounded-lg border-transparent bg-card text-card-foreground dark:bg-card"
        >
          <SignaturePadGuide className="inset-x-4 bottom-5" />
        </SignaturePadArea>
        <div className="mt-2 flex gap-2">
          <Button
            disabled={empty}
            aria-pressed={accepted}
            onClick={() => setAccepted(!accepted)}
            className={cn("flex-1", SOLID)}
          >
            {accepted ? "Signed on Oct 15" : "Accept"}
          </Button>
          <SignaturePadUndo
            size="icon"
            className="bg-background text-foreground dark:bg-background"
          />
          <SignaturePadClear
            size="icon"
            className="bg-background text-foreground dark:bg-background"
          />
        </div>
      </SignaturePad>
    </Slab>
  )
}

/** The courier comes when you say so. */
export function PickupTile() {
  const [time, setTime] = useState("15:00")
  const [hour, minute] = time.split(":")
  return (
    <Slab ground="invert" className="p-1">
      <div className="p-3">
        <p className="font-medium">Courier pickup</p>
        <p className="mt-1 flex items-baseline gap-1.5 font-medium">
          <span className="headline text-7xl leading-none tabular-nums">
            {Number(hour) % 12 || 12}:{minute}
          </span>
          {Number(hour) < 12 ? "AM" : "PM"}
        </p>
      </div>
      <TimePicker
        hourCycle={12}
        minuteStep={15}
        min="08:00"
        max="18:45"
        value={time}
        onValueChange={(value) => value && setTime(value)}
      >
        <TimePickerColumns className="overflow-hidden rounded-lg bg-popover text-popover-foreground *:flex-1" />
      </TimePicker>
    </Slab>
  )
}

const CATEGORIES = ["Ceramics", "Linen", "Lamps", "Kitchen", "Gifts"]

export function ProductTile() {
  const id = useId()
  const [price, setPrice] = useState("0")
  const [tags, setTags] = useState(["Handmade", "Wool"])
  const [tag, setTag] = useState("")
  const invalid = !(Number(price) > 0)
  return (
    <Slab className="grid gap-4">
      <Field className="gap-2">
        <FieldLabel htmlFor={`${id}-name`}>Product name</FieldLabel>
        <Input id={`${id}-name`} defaultValue="Wool throw" />
      </Field>
      <Field className="gap-2">
        <FieldLabel htmlFor={`${id}-category`}>Category</FieldLabel>
        <Select items={CATEGORIES} defaultValue="Gifts">
          <SelectTrigger
            id={`${id}-category`}
            aria-label="Category"
            className="w-full"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field data-invalid={invalid} className="gap-2">
        <FieldLabel htmlFor={`${id}-price`}>Price</FieldLabel>
        <InputGroup>
          <InputGroupAddon>$</InputGroupAddon>
          <InputGroupInput
            id={`${id}-price`}
            inputMode="decimal"
            value={price}
            aria-invalid={invalid}
            onChange={(event) => setPrice(event.target.value)}
          />
        </InputGroup>
        {invalid && <FieldError>Enter a price above zero.</FieldError>}
      </Field>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const next = tag.trim()
          if (next && !tags.includes(next)) setTags([...tags, next])
          setTag("")
        }}
      >
        <Field className="gap-2">
          <FieldLabel htmlFor={`${id}-tags`}>Tags</FieldLabel>
          <Input
            id={`${id}-tags`}
            placeholder="Type one, press Enter"
            maxLength={16}
            value={tag}
            onChange={(event) => setTag(event.target.value)}
          />
        </Field>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((name) => (
            <Badge key={name} variant="secondary" className="h-6 pr-1">
              {name}
              <button
                type="button"
                aria-label={`Remove ${name}`}
                onClick={() => setTags(tags.filter((one) => one !== name))}
                className={cn(
                  "press rounded-full p-0.5 hover:bg-secondary-foreground/15",
                  FOCUS
                )}
              >
                <XIcon className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      </form>
    </Slab>
  )
}

const SWITCHES = [
  { name: "New orders", on: true },
  { name: "Low stock", on: true },
  { name: "Weekly summary", on: false },
]

export function SettingsTile() {
  const id = useId()
  const [level, setLevel] = useState(24)
  const [on, setOn] = useState(() =>
    SWITCHES.filter((entry) => entry.on).map(({ name }) => name)
  )
  return (
    <Slab className="grid gap-3.5">
      {SWITCHES.map(({ name }) => (
        <Field key={name} orientation="horizontal">
          <FieldLabel htmlFor={`${id}-${name}`}>{name}</FieldLabel>
          <Switch
            id={`${id}-${name}`}
            checked={on.includes(name)}
            onCheckedChange={(checked) =>
              setOn((now) =>
                checked ? [...now, name] : now.filter((one) => one !== name)
              )
            }
          />
        </Field>
      ))}
      <Field
        className="gap-2.5 border-y py-3.5"
        data-disabled={!on.includes("Low stock")}
      >
        <div className="flex justify-between">
          <FieldTitle>Tell me at</FieldTitle>
          <span className="text-muted-foreground tabular-nums">
            {level} pieces
          </span>
        </div>
        <RangeSlider
          label="Low stock"
          thumbs={["Tell me at"]}
          max={40}
          disabled={!on.includes("Low stock")}
          value={[level]}
          onValueChange={([next]) => setLevel(next)}
        />
      </Field>
      <Field orientation="horizontal">
        <Checkbox id={`${id}-email`} defaultChecked />
        <FieldLabel htmlFor={`${id}-email`}>By email</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id={`${id}-text`} />
        <FieldLabel htmlFor={`${id}-text`}>By text message</FieldLabel>
      </Field>
    </Slab>
  )
}
