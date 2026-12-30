"use client"

import {
  BookOpenIcon,
  CameraIcon,
  CreditCardIcon,
  type LucideIcon,
  MailIcon,
  StarIcon,
  TruckIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

import type { Shop } from "./settings-data"
import type { ServiceId, ServiceState } from "./settings-live"
import { Panel, ShopLogo } from "./settings-parts"

type Fact = [label: string, value: string]

export type Service = {
  id: ServiceId
  name: string
  what: string
  icon: LucideIcon
  text: string
  /** What it does while it is connected. */
  facts: Fact[]
  problem?: { text: string; facts: Fact[] }
  /** Where it sits around the logo, in percent. */
  x: number
  y: number
}

export const SERVICES: Service[] = [
  {
    id: "payments",
    name: "Paylane",
    what: "Card payments",
    icon: CreditCardIcon,
    text: "Takes cards at the checkout and pays you every morning.",
    facts: [
      ["Paid out today", "$2,589"],
      ["Fee", "1.4%"],
    ],
    x: 17,
    y: 18,
  },
  {
    id: "courier",
    name: "Northpost",
    what: "Courier",
    icon: TruckIcon,
    text: "Prints parcel labels and picks up at 3 PM.",
    facts: [
      ["Next pickup", "Today, 3 PM"],
      ["Labels this month", "372"],
    ],
    x: 50,
    y: 13,
  },
  {
    id: "instagram",
    name: "Instagram",
    what: "Sales channel",
    icon: CameraIcon,
    text: "Shows your products where people already look at them.",
    facts: [
      ["Products shown", "14"],
      ["Share of revenue", "17%"],
    ],
    x: 83,
    y: 18,
  },
  {
    id: "books",
    name: "Ledgerly",
    what: "Bookkeeping",
    icon: BookOpenIcon,
    text: "Books every sale and every refund for your accountant.",
    facts: [
      ["Last booked", "Today"],
      ["Waiting", "0 sales"],
    ],
    problem: {
      text: "The password changed on Tuesday. Sales have been waiting since.",
      facts: [
        ["Last booked", "Oct 13"],
        ["Waiting", "48 sales"],
      ],
    },
    x: 17,
    y: 80,
  },
  {
    id: "letters",
    name: "Postcard",
    what: "Newsletter",
    icon: MailIcon,
    text: "Sends the newsletter to everyone who asked for it.",
    facts: [
      ["Readers", "2,140"],
      ["Next letter", "Draft"],
    ],
    x: 50,
    y: 85,
  },
  {
    id: "reviews",
    name: "Kindword",
    what: "Reviews",
    icon: StarIcon,
    text: "Asks customers for a review a week after the parcel arrives.",
    facts: [
      ["Asked this week", "0"],
      ["Reviews", "0"],
    ],
    x: 83,
    y: 80,
  },
]

const TILE: Record<ServiceState, string> = {
  on: "bg-primary text-primary-foreground",
  broken: "bg-warning text-warning-foreground",
  off: "border-2 border-dashed border-border-hover bg-card text-muted-foreground",
}
const CABLE: Record<ServiceState, string> = {
  on: "stroke-primary",
  broken: "stroke-warning [stroke-dasharray:10_8]",
  off: "stroke-border-hover [stroke-dasharray:2_8]",
}
export const STATE_NAME: Record<ServiceState, string> = {
  on: "Connected",
  broken: "Needs you",
  off: "Off",
}

/** The shop in the middle, with a cable to everything it works with. */
export function HubPanel({
  shop,
  services,
  picked,
  onPick,
}: {
  shop: Shop
  services: Record<ServiceId, ServiceState>
  picked: ServiceId
  onPick: (service: ServiceId) => void
}) {
  const connected = SERVICES.filter(({ id }) => services[id] === "on").length
  return (
    <Panel
      spot="services"
      className="flex flex-col bg-secondary text-secondary-foreground @2xl:p-5"
    >
      <div className="flex items-end gap-3">
        <p className="headline text-7xl leading-[0.85] tabular-nums @2xl:text-8xl @2xl:leading-[0.85]">
          {connected}
        </p>
        <h4 className="font-medium">
          of {SERVICES.length} services
          <br />
          connected
        </h4>
      </div>
      <div className="relative mt-4 min-h-80 flex-1">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          className="absolute inset-0 size-full"
        >
          {SERVICES.map(({ id, x, y }) => (
            <path
              key={id}
              d={`M50 48L${x} ${y}`}
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeWidth="5"
              className={cn("transition-colors", CABLE[services[id]])}
            />
          ))}
        </svg>
        <ShopLogo
          shop={shop}
          className="absolute top-[48%] left-1/2 size-22 -translate-1/2 rounded-2xl border-4 border-secondary"
        />
        {SERVICES.map(({ id, name, icon: Icon, x, y }) => (
          <button
            key={id}
            type="button"
            aria-pressed={picked === id}
            onClick={() => onPick(id)}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={cn(
              "group/node absolute flex w-24 -translate-1/2 press items-center gap-2 rounded-lg text-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              /* The name stays clear of the cable. */
              y < 50 ? "flex-col-reverse" : "flex-col"
            )}
          >
            <span
              className={cn(
                "grid size-14 place-items-center rounded-xl outline-3 outline-offset-2 outline-transparent transition-colors group-hover/node:outline-secondary-foreground/40 group-aria-pressed/node:outline-secondary-foreground",
                TILE[services[id]]
              )}
            >
              <Icon className="size-6" />
            </span>
            <span className="rounded-sm bg-secondary px-1 text-xs leading-tight font-semibold">
              {name}
              <span className="block font-normal">
                {STATE_NAME[services[id]]}
              </span>
            </span>
          </button>
        ))}
      </div>
    </Panel>
  )
}
