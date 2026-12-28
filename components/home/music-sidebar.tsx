"use client"

import { MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** What the grid shows. "All" and "Liked" sit next to the moods. */
export const SHELVES = ["All records", "Liked", "Morning", "Focus", "Late"]

/** Hours listened, Monday to Sunday, as a share of the tallest bar. */
const WEEK = [35, 60, 45, 80, 100, 70, 25]

/** A column on wide screens, a bar on top on small ones. */
export function MusicSidebar({
  shelf,
  counts,
  onShelf,
  mode,
  onMode,
}: {
  shelf: string
  counts: number[]
  onShelf: (shelf: string) => void
  mode: "light" | "dark"
  onMode: () => void
}) {
  const other = mode === "dark" ? "light" : "dark"
  return (
    <div className="flex flex-col gap-5 border-sidebar-border bg-sidebar text-sidebar-foreground @max-3xl:border-b @3xl:border-r">
      <div className="flex items-center gap-2.5 px-4 pt-1.5 @max-3xl:pb-1.5 @3xl:pt-5">
        <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0">
          <circle cx="12" cy="12" r="12" className="fill-sidebar-primary" />
          <path
            d="M3 4h4.6l13.4 16h-4.6z"
            className="fill-sidebar-primary-foreground"
          />
        </svg>
        <span className="mr-auto text-lg font-semibold tracking-tight">
          Overtone
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Show this app in ${other} mode`}
          onClick={onMode}
          className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-accent-active dark:hover:bg-sidebar-accent"
        >
          {mode === "dark" ? <SunIcon /> : <MoonIcon />}
        </Button>
      </div>

      <nav aria-label="Shelves" className="px-2 @max-3xl:hidden">
        <ul className="grid gap-0.5">
          {SHELVES.map((name, i) => (
            <li key={name} className={cn(i === 2 && "mt-4")}>
              <button
                type="button"
                aria-pressed={shelf === name}
                onClick={() => onShelf(name)}
                className={cn(
                  "flex h-9 w-full press items-center justify-between rounded-md px-2.5 text-sm outline-none [--press:0.985] focus-visible:ring-3 focus-visible:ring-ring/50",
                  shelf === name
                    ? "bg-sidebar-primary font-medium text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-accent-active"
                )}
              >
                {name}
                <span className="text-xs tabular-nums">{counts[i]}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto px-4 pb-5 @max-3xl:hidden">
        <p className="text-sm font-medium">This week</p>
        <p className="text-xs text-muted-foreground">6 hours 40 minutes</p>
        <div aria-hidden className="mt-3 flex h-28 items-end gap-1.5">
          {WEEK.map((share, day) => (
            <span
              key={day}
              style={{ height: `${share}%` }}
              className={cn(
                "flex-1 rounded-sm",
                day === 4 ? "bg-primary" : "bg-chart-4"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
