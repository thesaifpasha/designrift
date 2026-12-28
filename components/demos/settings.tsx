"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

import { PRIMARY } from "./parts"

const CURRENCIES = [
  { value: "usd", label: "US dollar (USD)" },
  { value: "eur", label: "Euro (EUR)" },
  { value: "gbp", label: "British pound (GBP)" },
]
const NOTIFICATIONS = [
  {
    label: "New orders",
    text: "An email for each order, as it comes in.",
    on: true,
  },
  {
    label: "Low stock",
    text: "One email a day with everything that is running out.",
    on: true,
  },
  {
    label: "Weekly summary",
    text: "Revenue and best sellers, every Monday morning.",
    on: false,
  },
]
const PLANS = [
  { value: "studio", name: "Studio", price: "Free", text: "50 orders a month" },
  {
    value: "shop",
    name: "Shop",
    price: "$29 a month",
    text: "Unlimited orders, 10 people",
  },
  {
    value: "warehouse",
    name: "Warehouse",
    price: "$79 a month",
    text: "Several locations, 50 people",
  },
]

function Section({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children: React.ReactNode
}) {
  return (
    <section className="grid gap-x-10 gap-y-5 py-7 @3xl:grid-cols-[14rem_1fr]">
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-1 max-w-prose text-sm text-muted-foreground">{text}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function Profile() {
  return (
    <FieldGroup className="gap-5">
      <div className="grid gap-5 @lg:grid-cols-2">
        <Field>
          <FieldLabel>Shop name</FieldLabel>
          <Input name="name" autoComplete="off" defaultValue="Fernhill" />
        </Field>
        <Field>
          <FieldLabel>Currency</FieldLabel>
          <Select items={CURRENCIES} name="currency" defaultValue="usd">
            <SelectTrigger className="w-full">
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
      </div>
      <Field>
        <FieldLabel>Support email</FieldLabel>
        <Input
          name="email"
          type="email"
          autoComplete="off"
          defaultValue="hello@fernhill.example"
        />
        <FieldDescription>
          Customers see this on their receipt.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel>About</FieldLabel>
        <Textarea
          className="rounded-lg"
          name="about"
          defaultValue="Ceramics, linen and lamps from small workshops, packed by hand."
        />
      </Field>
    </FieldGroup>
  )
}

function Notifications() {
  return (
    <FieldGroup className="gap-4">
      {NOTIFICATIONS.map(({ label, text, on }) => (
        <Field key={label} orientation="horizontal">
          <FieldContent>
            <FieldLabel>{label}</FieldLabel>
            <FieldDescription>{text}</FieldDescription>
          </FieldContent>
          <Switch defaultChecked={on} />
        </Field>
      ))}
    </FieldGroup>
  )
}

function Plans() {
  return (
    <RadioGroup
      name="plan"
      aria-label="Plan"
      defaultValue="shop"
      className="@xl:grid-cols-3"
    >
      {PLANS.map(({ value, name, price, text }) => (
        <FieldLabel
          key={value}
          className="press bg-card [--press:0.985] hover:border-border-hover has-data-checked:border-primary has-data-checked:bg-primary/10 has-[>[data-slot=field]]:rounded-lg dark:has-data-checked:border-primary"
        >
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{name}</FieldTitle>
              <span className="text-sm font-normal">{price}</span>
              <FieldDescription>{text}</FieldDescription>
            </FieldContent>
            <RadioGroupItem value={value} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  )
}

function DangerZone() {
  const [step, setStep] = useState<"idle" | "asking" | "deleted">("idle")
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border border-destructive/40 bg-card p-4">
      <p className="text-sm" aria-live="polite">
        {step === "idle" && "Delete the shop, its orders and its customers."}
        {step === "asking" && "Delete Fernhill and everything in it?"}
        {step === "deleted" && "Fernhill will be deleted tonight."}
      </p>
      <div className="flex gap-2">
        {step !== "idle" && (
          <Button type="button" variant="ghost" onClick={() => setStep("idle")}>
            {step === "asking" ? "Cancel" : "Keep it"}
          </Button>
        )}
        {step !== "deleted" && (
          <Button
            type="button"
            variant="destructive"
            onClick={() => setStep(step === "idle" ? "asking" : "deleted")}
          >
            {step === "idle" ? "Delete shop" : "Yes, delete it"}
          </Button>
        )}
      </div>
    </div>
  )
}

export function SettingsDemo() {
  const [saved, setSaved] = useState(false)
  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <form
        className="flex h-full flex-col"
        onChange={() => setSaved(false)}
        onSubmit={(event) => {
          event.preventDefault()
          setSaved(true)
        }}
      >
        <header className="flex shrink-0 items-center gap-3 border-b px-4 py-3 @3xl:px-8">
          <h2 className="mr-auto text-lg font-semibold tracking-tight">
            Settings
          </h2>
          <span role="status" className="text-sm text-success">
            {saved && "Saved"}
          </span>
          <Button type="submit" className={PRIMARY}>
            Save changes
          </Button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-4xl divide-y px-4 @3xl:px-8">
            <Section
              title="Shop profile"
              text="What customers see on receipts and parcels."
            >
              <Profile />
            </Section>
            <Section title="Notifications" text="Emails we send to your team.">
              <Notifications />
            </Section>
            <Section title="Plan" text="Change it at any time.">
              <Plans />
            </Section>
            <Section title="Danger zone" text="Think twice before you click.">
              <DangerZone />
            </Section>
          </div>
        </div>
      </form>
    </div>
  )
}
