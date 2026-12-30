"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

import { ACCESS, type Access, OWNER, PEOPLE } from "./settings-data"
import type { Invite } from "./settings-live"
import { Panel } from "./settings-parts"

/** One color per role, on the cards and on the bar. */
export const ROLE_FILL: Record<Access | "owner", string> = {
  owner: "bg-primary text-primary-foreground",
  manager: "bg-highlight text-highlight-foreground",
  editor: "bg-secondary text-secondary-foreground",
  viewer: "bg-primary-3 text-primary-12",
}

const ORDER = ["owner", "manager", "editor", "viewer"] as const
const roleName = (role: (typeof ORDER)[number]) =>
  role === "owner" ? "Owner" : ACCESS[role].label

type Seat = { key: string; text: string; note: string; className: string }

/** Every seat of the plan in one bar. Point at a seat to see who sits there. */
export function SeatsPanel({
  team,
  invites,
  seats,
  used,
}: {
  team: Record<string, Access | null>
  invites: Invite[]
  seats: number
  used: number
}) {
  const [active, setActive] = useState<Seat | null>(null)
  const roles = PEOPLE.map((person) => ({
    ...person,
    access: person === OWNER ? ("owner" as const) : team[person.name],
  }))
  const taken: Seat[] = [
    ...ORDER.flatMap((role) =>
      roles
        .filter(({ access }) => access === role)
        .map(({ name, initials }) => ({
          key: name,
          text: initials,
          note: `${name}, ${roleName(role).toLowerCase()}`,
          className: ROLE_FILL[role],
        }))
    ),
    ...invites.map(({ email }) => ({
      key: email,
      text: "?",
      note: `${email}, invited`,
      className:
        "border-2 border-dashed border-invert-foreground/70 text-invert-foreground",
    })),
  ]
  const free = Math.max(0, seats - taken.length)
  const roomy = seats <= 10

  return (
    <Panel
      spot="seats"
      className="border-invert bg-invert text-invert-foreground @2xl:p-5"
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <h4 className="font-medium">Seats taken</h4>
          <p className="mt-1 headline text-7xl leading-none tabular-nums @2xl:text-8xl">
            {used}
            <span className="ml-2 text-3xl tracking-normal @2xl:text-4xl">
              of {seats}
            </span>
          </p>
        </div>
        <ul className="hidden flex-wrap justify-end gap-x-4 gap-y-1 text-xs font-medium @lg:flex">
          {ORDER.map((role) => (
            <li key={role} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className={cn("size-3 rounded-sm", ROLE_FILL[role])}
              />
              {roleName(role)}
            </li>
          ))}
        </ul>
      </div>
      <div
        role="img"
        aria-label={`${used} of ${seats} seats taken: ${taken.map(({ note }) => note).join("; ")}`}
        onPointerLeave={() => setActive(null)}
        className={cn("mt-4 flex h-16 @2xl:h-20", !roomy && "-mx-px")}
      >
        {taken.map((seat) => (
          <span
            key={seat.key}
            onPointerEnter={() => setActive(seat)}
            className={cn(
              "flex min-w-0 flex-1 transition-opacity",
              roomy ? "px-0.5 first:pl-0 last:pr-0" : "px-px",
              active && active.key !== seat.key && "opacity-50"
            )}
          >
            <span
              className={cn(
                "grid min-w-0 flex-1 place-items-center overflow-hidden rounded-md text-xs font-semibold transition-colors @2xl:text-base",
                seat.className
              )}
            >
              {roomy && seat.text}
            </span>
          </span>
        ))}
        {Array.from({ length: free }, (_, index) => (
          <span
            key={index}
            className={cn(
              "flex min-w-0 flex-1",
              roomy ? "px-0.5 last:pr-0" : "px-px"
            )}
          >
            <span className="flex-1 rounded-md bg-invert-foreground/15" />
          </span>
        ))}
      </div>
      <p className="mt-2.5 truncate font-medium">
        {active?.note ??
          (free === 0
            ? "Every seat is taken"
            : `Room for ${free} more ${free === 1 ? "person" : "people"}`)}
      </p>
    </Panel>
  )
}
