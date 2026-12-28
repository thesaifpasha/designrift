"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

import { count, money } from "./format"

const GOALS = [
  {
    label: "Revenue",
    now: 95_838,
    goal: 110_000,
    write: money,
    color: "var(--primary)",
  },
  {
    label: "New customers",
    now: 389,
    goal: 500,
    write: count,
    color: "var(--chart-2)",
  },
  {
    label: "Reviews",
    now: 61,
    goal: 100,
    write: count,
    color: "var(--chart-3)",
  },
].map((goal, index) => ({
  ...goal,
  share: Math.round((goal.now / goal.goal) * 100),
  radius: 84 - index * 19,
}))

/** Glowing rings after ReUI's radial chart. Point at a ring or a row. */
export function Goals() {
  const [active, setActive] = useState(GOALS[0].label)
  const shown = GOALS.find(({ label }) => label === active) ?? GOALS[0]

  return (
    <div className="flex flex-1 flex-col items-center justify-between gap-4">
      <div className="relative my-auto aspect-square w-full max-w-48">
        <svg
          viewBox="0 0 184 184"
          aria-hidden
          className="size-full -rotate-90 overflow-visible"
        >
          {GOALS.map(({ label, share, color, radius }) => (
            <g
              key={label}
              fill="none"
              strokeWidth="14"
              strokeLinecap="round"
              onPointerEnter={() => setActive(label)}
              className={cn(
                "transition-opacity duration-200",
                label !== active && "opacity-60"
              )}
            >
              <circle
                cx="92"
                cy="92"
                r={radius}
                style={{
                  stroke: `color-mix(in oklab, ${color} 16%, transparent)`,
                }}
              />
              <circle
                cx="92"
                cy="92"
                r={radius}
                pathLength={100}
                strokeDasharray={`${share} 100`}
                className="transition-[stroke-dasharray] duration-900 ease-out motion-safe:starting:[stroke-dasharray:0_100]"
                style={{
                  stroke: color,
                  filter: `drop-shadow(0 0 7px color-mix(in oklab, ${color} 55%, transparent))`,
                }}
              />
            </g>
          ))}
        </svg>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 grid place-items-center headline text-2xl tabular-nums"
        >
          {shown.share}%
        </span>
      </div>
      <ul className="w-full text-sm">
        {GOALS.map(({ label, now, goal, write, color, share }) => (
          <li
            key={label}
            onPointerEnter={() => setActive(label)}
            className={cn(
              "flex h-7 items-center gap-2 transition-colors",
              label !== active && "text-muted-foreground"
            )}
          >
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ background: color }}
            />
            <span className="flex-1 truncate font-medium">{label}</span>
            <span className="text-xs tabular-nums">
              {write(now)} of {write(goal)}
              <span className="sr-only">, {share}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
