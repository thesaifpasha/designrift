"use client"

import { CheckIcon } from "lucide-react"

import { ProductArt } from "@/components/graphics/products"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { count, money } from "./format"
import { PRIMARY } from "./parts"
import {
  type Billing,
  ORDERS_THIS_MONTH,
  type Plan,
  type PlanId,
  PLANS,
  plural,
} from "./settings-data"
import { Panel } from "./settings-parts"

/** The bigger the plan, the fuller the shelf. */
const SHELF: Record<PlanId, string[]> = {
  studio: ["Stoneware mug"],
  shop: ["Glazed bud vase", "Enamel stockpot", "Stoneware mug"],
  warehouse: [
    "Brass reading lamp",
    "Glazed bud vase",
    "Enamel stockpot",
    "Beeswax candles, pair",
  ],
}

/** Why the shop has outgrown a plan, or nothing when it fits. */
function outgrown(plan: Plan, seats: number) {
  const reasons = [
    plan.orders !== null &&
      ORDERS_THIS_MONTH > plan.orders &&
      `${count(ORDERS_THIS_MONTH)} orders`,
    seats > plan.people && plural(seats, "person", "people"),
  ].filter(Boolean)
  return reasons.length > 0 ? `You have ${reasons.join(" and ")}` : null
}

function PlanCard({
  plan,
  yearly,
  chosen,
  seats,
  onChoose,
}: {
  plan: Plan
  yearly: boolean
  chosen: boolean
  seats: number
  onChoose: () => void
}) {
  const price = yearly ? plan.yearly : plan.monthly
  const reason = outgrown(plan, seats)
  const limits = [
    plan.orders === null ? "Unlimited orders" : `${plan.orders} orders a month`,
    `${plan.people} people`,
    `${plan.storage} GB for photos`,
    plural(plan.locations, "location"),
    `Help ${plan.support.toLowerCase()}`,
  ]
  return (
    <li
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card transition-colors",
        chosen && "border-invert bg-invert text-invert-foreground"
      )}
    >
      <div
        className={cn(
          "flex min-h-28 flex-1 items-end justify-center border-b-4 px-3 transition-colors",
          chosen
            ? "border-highlight bg-secondary"
            : "border-primary-7 bg-primary-3"
        )}
      >
        {SHELF[plan.id].map((name) => (
          <ProductArt
            key={name}
            name={name}
            /* The drawings stand 16 of 120 units above their box. */
            className="-mx-1.5 w-0 max-w-24 flex-1 translate-y-[13.3%] @6xl:max-w-36"
          />
        ))}
      </div>
      <div className="flex flex-col p-4">
        <p className="flex items-baseline justify-between gap-2">
          <span className="text-base font-semibold">{plan.name}</span>
          <span className="headline text-4xl leading-none tabular-nums">
            {price === 0 ? "Free" : money(price)}
          </span>
        </p>
        <ul className="mt-3 mb-4 flex flex-col gap-1.5">
          {limits.map((limit) => (
            <li key={limit} className="flex items-center gap-2">
              <CheckIcon aria-hidden className="size-4 shrink-0" />
              {limit}
            </li>
          ))}
        </ul>
        {chosen ? (
          <p className="mt-auto flex h-9 items-center justify-center rounded-md bg-invert-foreground/15 font-medium">
            Your plan
          </p>
        ) : reason ? (
          <p className="mt-auto flex h-9 items-center justify-center rounded-md bg-muted px-2 text-center text-xs font-medium text-muted-foreground">
            {reason}
          </p>
        ) : (
          <Button className={cn(PRIMARY, "mt-auto")} onClick={onChoose}>
            Take {plan.name}
          </Button>
        )}
      </div>
    </li>
  )
}

export function ComparePanel({
  billing,
  seats,
  onChange,
}: {
  billing: Billing
  seats: number
  onChange: (patch: Partial<Billing>) => void
}) {
  return (
    <Panel spot="compare" className="border-0 bg-transparent p-0">
      <ul className="grid h-full gap-3 @xl:grid-cols-3">
        {PLANS.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            yearly={billing.yearly}
            chosen={plan.id === billing.plan}
            seats={seats}
            onChoose={() => onChange({ plan: plan.id })}
          />
        ))}
      </ul>
    </Panel>
  )
}
