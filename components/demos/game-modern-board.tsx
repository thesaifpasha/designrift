"use client"

import { useState } from "react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { useGame } from "./game-engine"
import { Caption, DIGITS, Panel } from "./game-modern-parts"
import { game } from "./game-modern-play"
import type { Tally } from "./game-modern-state"

const accuracy = ({ shots, hits }: Tally) =>
  shots ? Math.min(100, Math.round((hits / shots) * 100)) : 0

const COLUMNS: {
  key: string
  label: string
  of: (row: Tally) => number
  unit?: string
}[] = [
  { key: "score", label: "Score", of: (row) => row.score },
  { key: "bursts", label: "Bursts", of: (row) => row.bursts },
  { key: "assists", label: "Assists", of: (row) => row.assists },
  { key: "damage", label: "Damage", of: (row) => row.damage },
  { key: "accuracy", label: "Accuracy", of: accuracy, unit: "%" },
]

/** The result of a round. A click on a column sorts by it, a second one turns the order. */
export function Board() {
  const { board, tallies, wave, phase } = useGame(game)
  const [view, setView] = useState("last")
  const [sort, setSort] = useState({ key: "score", isDown: true })
  const column = COLUMNS.find(({ key }) => key === sort.key)!
  const rows = [...(view === "last" ? board : tallies)].sort(
    (a, b) =>
      (column.of(b) - column.of(a)) * (sort.isDown ? 1 : -1) ||
      a.name.localeCompare(b.name)
  )
  const best = Math.max(...rows.map(column.of), 1)
  return (
    <Panel
      index={3}
      title="Scoreboard"
      caption={
        view === "last"
          ? phase === "sealed"
            ? `Wave ${wave}, gate sealed`
            : "Last round"
          : `Wave ${wave}, live`
      }
      className="h-full"
      aside={
        <ToggleGroup
          aria-label="Round"
          deselectable={false}
          value={[view]}
          onValueChange={([value]) => setView(String(value))}
          className="gap-0.5"
        >
          <ToggleGroupItem value="last" size="sm">
            Last round
          </ToggleGroupItem>
          <ToggleGroupItem value="live" size="sm">
            Live
          </ToggleGroupItem>
        </ToggleGroup>
      }
    >
      <div className="flex-1 overflow-x-auto p-4 pt-2">
        <table className="w-full min-w-120 border-collapse text-sm">
          <thead>
            <tr className="border-b">
              <th scope="col" className="w-8 py-1.5 text-left">
                <Caption>No.</Caption>
              </th>
              <th scope="col" className="py-1.5 text-left">
                <Caption>Operator</Caption>
              </th>
              {COLUMNS.map(({ key, label }) => {
                const isSorted = sort.key === key
                return (
                  <th
                    key={key}
                    scope="col"
                    aria-sort={
                      isSorted
                        ? sort.isDown
                          ? "descending"
                          : "ascending"
                        : "none"
                    }
                    className="py-1 text-right"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSort({ key, isDown: isSorted ? !sort.isDown : true })
                      }
                      className={cn(
                        "-mr-1.5 inline-flex press items-center gap-1 rounded-xs px-1.5 py-0.5 text-[0.625rem] font-medium tracking-[0.14em] uppercase outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring",
                        isSorted ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {label}
                      <svg
                        viewBox="0 0 8 8"
                        aria-hidden
                        className={cn(
                          "size-2 fill-current transition-transform duration-150",
                          !isSorted && "opacity-0",
                          isSorted && !sort.isDown && "rotate-180"
                        )}
                      >
                        <path d="M0 1.500h8L4 7Z" />
                      </svg>
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const isYou = row.name === "You"
              return (
                <tr
                  key={row.name}
                  className={cn(
                    "border-b last:border-b-0",
                    isYou && "bg-accent text-accent-foreground"
                  )}
                >
                  <td
                    className={cn(
                      DIGITS,
                      "py-2 pl-1.5 text-xs",
                      index === 0
                        ? "text-primary-text"
                        : "text-muted-foreground"
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td className="py-2">
                    <span className="font-semibold">{row.name}</span>
                    <span className="ml-2 text-[0.625rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                      {row.role}
                    </span>
                  </td>
                  {COLUMNS.map(({ key, of, unit }) => (
                    <td
                      key={key}
                      className={cn(
                        DIGITS,
                        "py-2 text-right text-xs",
                        key === sort.key
                          ? ""
                          : "font-medium text-muted-foreground"
                      )}
                    >
                      {key === sort.key && (
                        <span
                          aria-hidden
                          className="mr-2 inline-block h-1.5 w-10 bg-foreground/15 align-middle"
                        >
                          <span
                            style={{ scale: `${of(row) / best} 1` }}
                            className="block h-full origin-left bg-primary transition-[scale] duration-200"
                          />
                        </span>
                      )}
                      {of(row).toLocaleString("en-US")}
                      {unit}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
