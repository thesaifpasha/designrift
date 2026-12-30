"use client"

import {
  CheckIcon,
  FileWarningIcon,
  ImagePlusIcon,
  RotateCcwIcon,
  StoreIcon,
  TruckIcon,
  XIcon,
  ZapIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Spinner } from "@/components/ui/spinner"
import { ProductArt, PRODUCT_NAMES } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { exactMoney, money } from "./format"
import { PRICES, RangeSlider, Slab, Thumb } from "./kit-parts"

const CART = [
  { name: "Paper globe lamp", count: 1 },
  { name: "Stoneware mug", count: 2 },
]
const TOTAL = CART.reduce(
  (sum, { name, count }) => sum + PRICES[name] * count,
  0
)
const COUPON = "LAMP20"
const OFF = PRICES["Paper globe lamp"] * 0.2

export function CheckoutTile() {
  const [code, setCode] = useState("")
  const [coupon, setCoupon] = useState<"none" | "wrong" | "applied">("none")
  const applied = coupon === "applied"
  return (
    <Slab className="grid gap-3">
      <ul className="grid gap-2">
        {CART.map(({ name, count }) => (
          <li key={name} className="flex items-center gap-2.5">
            <Thumb name={name} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate font-medium">{name}</span>
              <span className="text-xs text-muted-foreground">
                {count} {count === 1 ? "piece" : "pieces"}
              </span>
            </span>
            <span className="tabular-nums">
              {exactMoney(PRICES[name] * count)}
            </span>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setCoupon(code.trim().toUpperCase() === COUPON ? "applied" : "wrong")
        }}
      >
        <Field data-invalid={coupon === "wrong"} className="gap-1.5">
          <InputGroup>
            <InputGroupInput
              aria-label="Coupon"
              aria-invalid={coupon === "wrong"}
              placeholder={`Try ${COUPON}`}
              value={code}
              disabled={applied}
              onChange={(event) => {
                setCode(event.target.value)
                setCoupon("none")
              }}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type={applied ? "button" : "submit"}
                variant="secondary"
                disabled={code.trim() === ""}
                onClick={() => {
                  if (!applied) return
                  setCoupon("none")
                  setCode("")
                }}
              >
                {applied ? "Remove" : "Apply"}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {coupon === "wrong" && (
            <FieldError>That coupon doesn&apos;t exist.</FieldError>
          )}
        </Field>
      </form>
      <dl className="grid gap-1 border-t pt-3 tabular-nums">
        {applied && (
          <div className="flex justify-between text-success">
            <dt>20% off the lamp</dt>
            <dd>-{exactMoney(OFF)}</dd>
          </div>
        )}
        <div className="flex justify-between text-muted-foreground">
          <dt>Delivery</dt>
          <dd>Free</dd>
        </div>
        <div className="mt-1 flex items-end justify-between font-medium">
          <dt>Total</dt>
          <dd className="headline text-4xl leading-none">
            {exactMoney(TOTAL - (applied ? OFF : 0))}
          </dd>
        </div>
      </dl>
      <PayButton />
    </Slab>
  )
}

function PayButton() {
  const [state, setState] = useState<"open" | "busy" | "paid">("open")
  useEffect(() => {
    if (state !== "busy") return
    const timer = setTimeout(() => setState("paid"), 1200)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <Button
      size="lg"
      aria-busy={state === "busy"}
      onClick={() => setState(state === "open" ? "busy" : "open")}
      className={cn(
        state === "paid" &&
          "bg-success text-success-foreground hover:bg-success active:bg-success"
      )}
    >
      {state === "busy" && <Spinner data-icon="inline-start" />}
      {state === "paid" && <CheckIcon data-icon="inline-start" />}
      {{ open: "Pay now", busy: "Paying", paid: "Paid" }[state]}
    </Button>
  )
}

const SPEEDS = [
  { value: "standard", name: "Standard", text: "3 to 5 days", icon: TruckIcon },
  { value: "express", name: "Express", text: "Tomorrow", icon: ZapIcon },
  { value: "pickup", name: "Pickup", text: "Open until six", icon: StoreIcon },
]

/** Three cards on the bare wall, without a tile around them. */
export function DeliveryTile() {
  return (
    <RadioGroup aria-label="Delivery" defaultValue="express" className="gap-2">
      {SPEEDS.map(({ value, name, text, icon: Icon }) => (
        <FieldLabel
          key={value}
          className="press bg-card [--press:0.985] hover:border-border-hover has-data-checked:border-primary has-data-checked:bg-accent has-data-checked:text-accent-foreground has-data-checked:inset-ring has-data-checked:inset-ring-primary has-[>[data-slot=field]]:rounded-lg *:data-[slot=field]:p-3 dark:has-data-checked:border-primary dark:has-data-checked:bg-accent"
        >
          <Field orientation="horizontal">
            <Icon aria-hidden className="size-5 shrink-0" />
            <FieldContent className="gap-0">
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

const STEP = 20
const BARS = Array.from({ length: 15 }, (_, index) => {
  const from = index * STEP
  return {
    from,
    orders: data.orders.filter(
      ({ total }) => total >= from && total < from + STEP
    ).length,
  }
})
const MOST = Math.max(...BARS.map(({ orders }) => orders))
const MAX = BARS.length * STEP

/** Drag the ends to count the orders in between. */
export function TotalsTile() {
  const [[low, high], setRange] = useState([40, 160])
  const inside = BARS.filter(({ from }) => from >= low && from < high)
  return (
    <Slab>
      <p className="flex items-end gap-2">
        <span className="headline text-7xl leading-[0.85] tabular-nums">
          {inside.reduce((sum, { orders }) => sum + orders, 0)}
        </span>
        <span className="leading-tight">
          orders from
          <span className="block font-medium tabular-nums">
            {money(low)} to {money(high)}
          </span>
        </span>
      </p>
      <div aria-hidden className="mt-4 flex h-20 items-end gap-0.5 px-2">
        {BARS.map((bar) => (
          <span
            key={bar.from}
            className={cn(
              "min-h-0.5 flex-1 rounded-t-sm transition-colors",
              inside.includes(bar) ? "bg-chart-1" : "bg-muted"
            )}
            style={{ height: `${(bar.orders / MOST) * 100}%` }}
          />
        ))}
      </div>
      <RangeSlider
        label="Order total"
        thumbs={["From", "To"]}
        max={MAX}
        step={STEP}
        value={[low, high]}
        onValueChange={([from, to]) => setRange([from, to])}
      />
    </Slab>
  )
}

type Upload = { product: string; done: number; failed?: boolean }

/** Files arrive a little at a time. The one that failed can try again. */
export function UploadsTile() {
  const [uploads, setUploads] = useState<Upload[]>([
    { product: "Wool throw", done: 100 },
    { product: "Enamel stockpot", done: 35 },
    { product: "Cherry wood spoon", done: 60, failed: true },
  ])
  const busy = uploads.some(({ done, failed }) => done < 100 && !failed)
  const next = PRODUCT_NAMES.find(
    (name) => !uploads.some(({ product }) => product === name)
  )
  useEffect(() => {
    if (!busy) return
    const timer = setInterval(
      () =>
        setUploads((now) =>
          now.map((upload) =>
            upload.failed || upload.done === 100
              ? upload
              : { ...upload, done: Math.min(100, upload.done + 5) }
          )
        ),
      400
    )
    return () => clearInterval(timer)
  }, [busy])

  return (
    <Slab className="grid gap-2">
      {uploads.map(({ product, done, failed }) => (
        <Attachment
          key={product}
          size="sm"
          state={failed ? "error" : done < 100 ? "uploading" : "done"}
          className="w-full rounded-lg"
        >
          <AttachmentMedia className="bg-secondary">
            {failed ? (
              <FileWarningIcon />
            ) : (
              <ProductArt name={product} className="size-4/5!" />
            )}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{product}</AttachmentTitle>
            {failed ? (
              <AttachmentDescription className="group-data-[state=error]/attachment:text-destructive">
                Connection lost
              </AttachmentDescription>
            ) : done < 100 ? (
              <Progress
                aria-label={`Uploading ${product}`}
                value={done}
                className="mt-1.5"
              />
            ) : (
              <AttachmentDescription>Uploaded</AttachmentDescription>
            )}
          </AttachmentContent>
          <AttachmentActions>
            {failed && (
              <AttachmentAction
                aria-label={`Retry ${product}`}
                onClick={() =>
                  setUploads((now) =>
                    now.map((upload) =>
                      upload.product === product
                        ? { ...upload, failed: false }
                        : upload
                    )
                  )
                }
              >
                <RotateCcwIcon />
              </AttachmentAction>
            )}
            <AttachmentAction
              aria-label={`Remove ${product}`}
              onClick={() =>
                setUploads((now) =>
                  now.filter((upload) => upload.product !== product)
                )
              }
            >
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      ))}
      <Button
        variant="outline"
        disabled={!next || uploads.length > 4}
        onClick={() =>
          next && setUploads((now) => [...now, { product: next, done: 0 }])
        }
        className="border-dashed"
      >
        <ImagePlusIcon data-icon="inline-start" />
        Add a photo
      </Button>
    </Slab>
  )
}
