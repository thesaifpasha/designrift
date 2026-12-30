"use client"

import { useId } from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { DangerPanel } from "./settings-danger"
import {
  clockTime,
  type Currency,
  type Ground,
  GROUNDS,
  type Mark,
  type Shop,
  type ShopErrors,
  TODAY,
} from "./settings-data"
import { HoursPanel } from "./settings-hours"
import { LabelPanel } from "./settings-label"
import type { SettingsState } from "./settings-live"
import { Choice, Panel, ShopMark, TextField } from "./settings-parts"

const MARKS: { value: Mark; label: string }[] = [
  { value: "hill", label: "Hills" },
  { value: "fern", label: "Fern" },
  { value: "house", label: "House" },
  { value: "sun", label: "Sunrise" },
  { value: "letter", label: "First letter" },
]

const CURRENCIES: { value: Currency; label: string }[] = [
  { value: "USD", label: "US dollar (USD)" },
  { value: "EUR", label: "Euro (EUR)" },
  { value: "GBP", label: "British pound (GBP)" },
]

type ShopProps = { shop: Shop; onChange: (patch: Partial<Shop>) => void }

/** Long names get smaller, so the sign never cuts one off. */
const nameSize = (length: number) =>
  length <= 9
    ? "text-5xl @md:text-7xl @2xl:text-6xl @3xl:text-7xl @6xl:text-9xl"
    : length <= 13
      ? "text-3xl @md:text-5xl @2xl:text-4xl @3xl:text-5xl @6xl:text-8xl"
      : "text-2xl @md:text-4xl @2xl:text-2xl @3xl:text-3xl @6xl:text-6xl"

/** The shop's sign. Type on it, change its color, hang another logo. */
function SignPanel({
  shop,
  paused,
  error,
  onChange,
}: ShopProps & { paused: boolean; error?: string }) {
  const id = useId()
  const today = shop.hours[TODAY]
  return (
    <Panel spot="sign" className="flex flex-col overflow-hidden p-0">
      <div
        className={cn(
          "flex min-h-44 flex-1 items-end gap-2 p-4 transition-colors @2xl:p-5",
          GROUNDS[shop.ground].className
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col self-stretch">
          <label htmlFor={id} className="font-medium">
            Shop name
          </label>
          <input
            id={id}
            value={shop.name}
            maxLength={20}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={!!error || undefined}
            aria-describedby={`${id}-note`}
            onChange={(event) => onChange({ name: event.target.value })}
            className={cn(
              "my-auto -ml-1 h-22 w-full min-w-0 border-b-2 border-current/25 bg-transparent px-1 headline leading-none outline-none hover:border-current/60 focus-visible:border-current focus-visible:ring-3 focus-visible:ring-current/30 @6xl:h-36",
              nameSize(shop.name.length)
            )}
          />
          <p id={`${id}-note`} className="font-medium">
            {error ??
              (paused
                ? "Paused, no new orders"
                : today.open
                  ? `Open today until ${clockTime(today.to)}`
                  : "Closed today")}
          </p>
        </div>
        <ShopMark
          mark={shop.mark}
          name={shop.name}
          className="-mr-2 -mb-8 size-28 shrink-0 @md:-mb-10 @md:size-44 @2xl:-mb-11 @6xl:-mb-15 @6xl:size-72"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 p-3">
        <div role="radiogroup" aria-label="Logo" className="flex gap-1.5">
          {MARKS.map(({ value, label }) => (
            <Choice
              key={value}
              name={`${id}-mark`}
              label={label}
              checked={shop.mark === value}
              onSelect={() => onChange({ mark: value })}
              className="grid size-11 place-items-center border bg-muted text-foreground hover:border-border-hover has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground"
            >
              <ShopMark mark={value} name={shop.name} className="size-7" />
            </Choice>
          ))}
        </div>
        <div role="radiogroup" aria-label="Logo color" className="flex gap-2">
          {(Object.keys(GROUNDS) as Ground[]).map((ground) => (
            <Choice
              key={ground}
              name={`${id}-ground`}
              label={GROUNDS[ground].label}
              checked={shop.ground === ground}
              onSelect={() => onChange({ ground })}
              className={cn(
                "size-7 rounded-full border border-border-hover ring-offset-2 ring-offset-card has-checked:ring-2 has-checked:ring-foreground",
                GROUNDS[ground].className
              )}
            />
          ))}
        </div>
      </div>
    </Panel>
  )
}

function DetailsPanel({
  shop,
  errors,
  onChange,
}: ShopProps & { errors: ShopErrors }) {
  const id = useId()
  return (
    <Panel
      spot="details"
      className="grid grid-cols-6 content-between gap-x-3 gap-y-4"
    >
      <TextField
        label="Street"
        value={shop.street}
        error={errors.street}
        maxLength={32}
        onValueChange={(street) => onChange({ street })}
        className="col-span-6 @md:col-span-3"
      />
      <TextField
        label="City"
        value={shop.city}
        error={errors.city}
        maxLength={20}
        onValueChange={(city) => onChange({ city })}
        className="col-span-6 @md:col-span-3"
      />
      <TextField
        label="State"
        value={shop.state}
        error={errors.state}
        maxLength={2}
        onValueChange={(state) => onChange({ state: state.toUpperCase() })}
        className="col-span-2"
      />
      <TextField
        label="ZIP code"
        value={shop.zip}
        error={errors.zip}
        inputMode="numeric"
        maxLength={5}
        onValueChange={(zip) => onChange({ zip })}
        className="col-span-4 @md:col-span-2"
      />
      <Field className="col-span-6 gap-1.5 @md:col-span-2">
        <FieldLabel id={`${id}-currency`}>Currency</FieldLabel>
        <Select
          items={CURRENCIES}
          value={shop.currency}
          onValueChange={(value) => onChange({ currency: value as Currency })}
        >
          <SelectTrigger aria-labelledby={`${id}-currency`} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CURRENCIES.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <TextField
        label="Support email"
        value={shop.email}
        error={errors.email}
        type="email"
        maxLength={40}
        onValueChange={(email) => onChange({ email })}
        className="col-span-6"
      />
    </Panel>
  )
}

export function ShopSection({
  draft: { shop },
  live,
  errors,
  round,
  change,
  act,
}: SettingsState & { errors: ShopErrors; round: number }) {
  const onChange = (patch: Partial<Shop>) => change("shop", patch)
  return (
    <div className="grid flex-1 gap-3 @2xl:grid-cols-[minmax(0,1fr)_19rem] @2xl:grid-rows-[auto_auto_1fr_auto] @6xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_22rem] @6xl:grid-rows-[minmax(15rem,1fr)_auto_auto]">
      <div className="grid @6xl:col-span-2">
        <SignPanel
          shop={shop}
          paused={live.paused}
          error={errors.name}
          onChange={onChange}
        />
      </div>
      <div className="grid @2xl:row-span-2 @6xl:row-span-3">
        <LabelPanel shop={shop} />
      </div>
      <DetailsPanel
        key={round}
        shop={shop}
        errors={errors}
        onChange={onChange}
      />
      <div className="grid @2xl:col-span-2 @6xl:col-span-1 @6xl:row-span-2">
        <HoursPanel shop={shop} errors={errors} onChange={onChange} />
      </div>
      <div className="grid @2xl:col-span-2 @6xl:col-span-1">
        <DangerPanel shop={shop} live={live} act={act} />
      </div>
    </div>
  )
}
