"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import type { Run } from "./agent-runs"
import { count, money } from "./format"

const FILLS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
]

/** What the run is building. It fills in while the agent works. */
export function AgentResult({ run }: { run: Run }) {
  const [active, setActive] = useState<string | null>(null)
  const { result, blocks, at } = run
  const over = (id: string) => {
    const index = blocks.findIndex((block) => block.id === id)
    return index !== -1 && index < at
  }
  const ready = over(result.readyAfter)
  const settled = over(result.doneAfter)
  const write = result.money ? money : count
  const total = result.rows.reduce((sum, { value }) => sum + value, 0)
  const shown = result.rows.find(({ label }) => label === active)

  return (
    <div className="grid grid-cols-1 gap-4 p-4">
      <section className="rounded-xl bg-primary p-4 text-primary-foreground">
        <h3 className="text-sm font-medium">
          {shown ? shown.label : result.title}
        </h3>
        <p className="mt-1 headline text-5xl leading-none tabular-nums">
          {ready ? write(shown ? shown.value : total) : write(0)}
        </p>
        <p className="mt-1 text-sm">
          {!ready ? "Working it out" : shown ? shown.detail : result.detail}
        </p>
        <div
          aria-hidden
          onPointerLeave={() => setActive(null)}
          className="mt-4 flex h-24 items-end gap-1.5"
        >
          {result.rows.map(({ label, value }) => (
            <span
              key={label}
              onPointerEnter={() => setActive(label)}
              className="flex h-full flex-1 items-end"
            >
              <span
                className={cn(
                  "w-full origin-bottom rounded-[min(var(--radius-sm),0.375rem)] transition-[scale,background-color] duration-250 ease-out motion-reduce:transition-colors",
                  ready ? "scale-y-100" : "scale-y-5",
                  !shown || shown.label === label
                    ? "bg-primary-foreground"
                    : "bg-primary-foreground/35"
                )}
                style={{
                  height: `${(value / result.rows[0].value) * 100}%`,
                }}
              />
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-xl border bg-card p-4 text-card-foreground">
        <div aria-hidden className="flex h-2 gap-0.5">
          {result.rows.map(({ label, value }, index) => (
            <span
              key={label}
              className={cn(
                "transition-opacity first:rounded-l-sm last:rounded-r-sm",
                ready ? FILLS[index % FILLS.length] : "bg-muted"
              )}
              style={{ flexGrow: value }}
            />
          ))}
        </div>
        <ul className="mt-3 -mb-1 grid">
          {result.rows.map(({ label, detail, value }, index) => (
            <li key={label} className="flex h-11 items-center gap-2.5 text-sm">
              <span
                aria-hidden
                className={cn(
                  "size-2 shrink-0 rounded-full transition-colors",
                  ready ? FILLS[index % FILLS.length] : "bg-border"
                )}
              />
              {ready ? (
                <span className="flex min-w-0 flex-1 items-center gap-2.5 transition-opacity duration-250 starting:opacity-0">
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate font-medium">{label}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {detail}
                    </span>
                  </span>
                  <Badge
                    className={
                      settled
                        ? "bg-success text-success-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }
                  >
                    {settled ? result.settled : result.pending}
                  </Badge>
                  <span className="w-14 text-right font-medium tabular-nums">
                    {write(value)}
                  </span>
                </span>
              ) : (
                <span className="h-3 flex-1 rounded-sm bg-muted" />
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
