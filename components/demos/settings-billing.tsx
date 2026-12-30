"use client"

import { cn } from "@/lib/utils"

import { count, money } from "./format"
import {
  type Billing,
  ORDERS_THIS_MONTH,
  type Plan,
  planOf,
} from "./settings-data"
import { InvoicesPanel } from "./settings-invoices"
import type { SettingsState } from "./settings-live"
import { Panel, Segments } from "./settings-parts"
import { PayCardPanel } from "./settings-pay-card"
import { ComparePanel } from "./settings-plans"

const TERMS = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
] as const

function PlanPanel({
  billing,
  waiting,
  onChange,
}: {
  billing: Billing
  /** The choice is not saved yet. */
  waiting: boolean
  onChange: (patch: Partial<Billing>) => void
}) {
  const plan = planOf(billing.plan)
  const price = billing.yearly ? plan.yearly : plan.monthly
  const saving = (plan.monthly - plan.yearly) * 12
  return (
    <Panel
      spot="plan"
      className="flex min-h-64 flex-col justify-between gap-4 border-primary bg-primary text-primary-foreground @2xl:p-5"
    >
      <div className="flex items-center justify-between gap-4">
        <h4 className="text-xl font-semibold">{plan.name}</h4>
        <Segments
          tone="primary"
          label="How you pay"
          options={[...TERMS]}
          value={billing.yearly ? "yearly" : "monthly"}
          onValueChange={(value) => onChange({ yearly: value === "yearly" })}
        />
      </div>
      <p
        key={price}
        className="flex items-end gap-3 transition-[opacity,translate] duration-200 ease-out motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0"
      >
        <span className="headline text-8xl leading-[0.8] tabular-nums @2xl:text-9xl @2xl:leading-[0.8] @6xl:text-[13rem]">
          {money(price)}
        </span>
        <span className="font-medium">
          a month,
          <br />
          {billing.yearly ? "paid once a year" : "paid every month"}
        </span>
      </p>
      <p className="flex flex-wrap justify-between gap-x-4 font-medium">
        <span>
          {waiting
            ? "Starts when you save"
            : `Next invoice on November 1, ${money(billing.yearly ? price * 12 : price)}`}
        </span>
        <span>
          {billing.yearly
            ? `You save ${money(saving)} a year`
            : `Yearly saves ${money(saving)}`}
        </span>
      </p>
    </Panel>
  )
}

/** Three tanks. They empty when you look at a larger plan. */
function UsagePanel({ plan, people }: { plan: Plan; people: number }) {
  const meters = [
    {
      label: "People",
      used: people,
      limit: plan.people,
      unit: "",
      fill: "bg-chart-1",
    },
    {
      label: "Photos",
      used: 6.2,
      limit: plan.storage,
      unit: " GB",
      fill: "bg-chart-2",
    },
    {
      label: "Locations",
      used: 1,
      limit: plan.locations,
      unit: "",
      fill: "bg-chart-3",
    },
  ]
  return (
    <Panel spot="usage" className="flex gap-4 @6xl:flex-col">
      <div className="flex min-w-0 flex-1 flex-col @6xl:flex-none">
        <h4 className="font-semibold">Used this month</h4>
        <p className="mt-auto pt-2 headline text-6xl leading-none tabular-nums">
          {count(ORDERS_THIS_MONTH)}
        </p>
        <p className="mt-1 text-muted-foreground">
          orders,
          <br />
          {plan.orders === null ? "no limit" : `${plan.orders} included`}
        </p>
      </div>
      <ul className="flex flex-[1.6] gap-2 @6xl:flex-1">
        {meters.map(({ label, used, limit, unit, fill }) => (
          <li key={label} className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="relative min-h-40 flex-1 overflow-hidden rounded-lg bg-muted @6xl:min-h-24">
              <span
                className={cn(
                  "absolute inset-0 origin-bottom transition-transform duration-250 ease-in-out motion-reduce:transition-none",
                  fill
                )}
                style={{ transform: `scaleY(${Math.min(1, used / limit)})` }}
              />
            </span>
            <span className="text-xs">
              <span className="block truncate font-semibold">{label}</span>
              <span className="block truncate text-muted-foreground tabular-nums">
                {used} of {limit}
                {unit}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export function BillingSection({
  draft,
  saved,
  live,
  change,
  act,
}: SettingsState) {
  const { billing, shop, team } = draft
  const people =
    1 + Object.values(team).filter((access) => access !== null).length
  const onChange = (patch: Partial<Billing>) => change("billing", patch)
  const waiting =
    billing.plan !== saved.billing.plan ||
    billing.yearly !== saved.billing.yearly
  return (
    <div className="grid flex-1 gap-3 @2xl:grid-cols-[minmax(0,1fr)_19rem] @2xl:grid-rows-[auto_auto_1fr] @6xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_21rem] @6xl:grid-rows-[auto_1fr_auto]">
      <div className="grid @6xl:col-span-2 @6xl:row-span-2">
        <PlanPanel billing={billing} waiting={waiting} onChange={onChange} />
      </div>
      <PayCardPanel card={live.card} act={act} />
      <div className="grid @2xl:col-span-2 @6xl:row-start-3">
        <ComparePanel
          billing={billing}
          seats={people + live.invites.length}
          onChange={onChange}
        />
      </div>
      <div className="grid gap-3 @2xl:col-span-2 @2xl:grid-cols-2 @6xl:col-span-1 @6xl:col-start-3 @6xl:row-span-2 @6xl:row-start-2 @6xl:grid-cols-1">
        <UsagePanel
          plan={planOf(billing.plan)}
          people={people + live.invites.length}
        />
        <InvoicesPanel shop={shop} />
      </div>
    </div>
  )
}
