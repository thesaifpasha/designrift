"use client"

import {
  CheckIcon,
  ChevronDownIcon,
  LoaderIcon,
  SquareIcon,
} from "lucide-react"
import { memo } from "react"

import { ProductArt } from "@/components/graphics/products"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { planOf, type Run, type RunState } from "./agent-runs"
import { TICK } from "./use-agent-runs"

const STATES: Record<RunState, string> = {
  working: "Working",
  waiting: "Needs you",
  done: "Done",
  stopped: "Stopped",
}

function StateTag({ state, guest }: Pick<Run, "state" | "guest">) {
  return (
    <span
      className={cn(
        "flex h-5 w-fit shrink-0 items-center gap-1 rounded-md px-1.5 text-xs font-semibold transition-colors [&_svg]:size-3",
        state === "working" && "bg-primary-4 text-primary-12",
        state === "waiting" && "bg-highlight text-highlight-foreground",
        state === "done" && "bg-success text-success-foreground",
        state === "stopped" && "bg-muted text-foreground"
      )}
    >
      {state === "working" && (
        <LoaderIcon aria-hidden className="motion-safe:animate-spin" />
      )}
      {state === "done" && <CheckIcon aria-hidden strokeWidth={3} />}
      {state === "stopped" && (
        <SquareIcon aria-hidden className="fill-current" />
      )}
      {state === "done" && guest ? "Answered" : STATES[state]}
    </span>
  )
}

/** One card per run. The open one is filled. */
const RunCard = memo(function RunCard({
  id,
  title,
  art,
  state,
  guest,
  open,
  onSelect,
}: Pick<Run, "id" | "title" | "art" | "state" | "guest"> & {
  open: boolean
  onSelect: (id: string) => void
}) {
  return (
    <button
      type="button"
      aria-current={open ? "true" : undefined}
      onClick={() => onSelect(id)}
      className={cn(
        "flex w-full press flex-col overflow-hidden rounded-xl border p-2 text-left text-sm outline-none [--press:0.985] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
        open
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-card text-card-foreground hover:border-border-hover hover:bg-accent hover:text-accent-foreground"
      )}
    >
      <span
        className={cn(
          "relative min-h-16 w-full flex-1 rounded-lg",
          open ? "bg-primary-foreground/20" : "bg-primary-3"
        )}
      >
        <ProductArt name={art} className="absolute inset-0 size-full p-1.5" />
      </span>
      <span className="line-clamp-2 px-1 pt-2 leading-tight font-semibold text-pretty">
        {title}
      </span>
      <span className="px-1 pt-1.5 pb-0.5">
        <StateTag state={state} guest={guest} />
      </span>
    </button>
  )
})

export function RunList({
  runs,
  selected,
  onSelect,
}: {
  runs: Run[]
  selected: string
  onSelect: (id: string) => void
}) {
  return (
    <nav aria-label="Runs" className="h-full overflow-y-auto">
      <ul className="flex min-h-full flex-col gap-2">
        {runs.map(({ id, title, art, state, guest }) => (
          <li key={id} className="flex max-h-60 min-h-37 flex-1">
            <RunCard
              id={id}
              title={title}
              art={art}
              state={state}
              guest={guest}
              open={id === selected}
              onSelect={onSelect}
            />
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** The run's name, how far it is and how long it took. */
export function RunHeader({
  run,
  children,
}: {
  run: Run
  children?: React.ReactNode
}) {
  const plan = planOf(run.blocks, run.at)
  const seconds = Math.round((run.spent * TICK) / 1000)
  return (
    <header className="shrink-0 border-b p-4 text-sm">
      <div className="flex items-center gap-2">
        {children ?? (
          <h2 className="min-w-0 flex-1 truncate font-semibold">{run.title}</h2>
        )}
        <StateTag state={run.state} guest={run.guest} />
        <p className="w-9 shrink-0 text-right font-medium tabular-nums">
          <span className="sr-only">Time spent: </span>
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </p>
      </div>
      {plan && (
        <div
          role="progressbar"
          aria-label="Steps done"
          aria-valuemin={0}
          aria-valuemax={plan.steps.length}
          aria-valuenow={plan.done}
          className="mt-3 flex h-1.5 gap-1"
        >
          {plan.steps.map(({ title, over }, index) => (
            <span
              key={title}
              className={cn(
                "flex-1 rounded-sm transition-colors duration-200",
                over
                  ? "bg-primary"
                  : index === plan.current && run.state === "waiting"
                    ? "bg-highlight"
                    : index === plan.current && run.state === "working"
                      ? "bg-primary-7 motion-safe:animate-pulse"
                      : "bg-primary-4"
              )}
            />
          ))}
        </div>
      )}
    </header>
  )
}

/** Where the runs have no column of their own, they are in this menu. */
export function RunMenu({
  run,
  runs,
  compact,
  onSelect,
}: {
  run: Run
  runs: Run[]
  /** Shows the product instead of the title. */
  compact?: boolean
  onSelect: (id: string) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={compact ? `Runs, now ${run.title}` : undefined}
        className={cn(
          "flex press items-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          compact
            ? "h-10 shrink-0 gap-1 rounded-xl bg-primary-3 px-2 text-primary-12 hover:bg-primary-5"
            : "-my-1.5 -ml-2 h-9 min-w-0 flex-1 gap-2 rounded-lg px-2 text-left font-semibold [--press:0.985] hover:bg-accent hover:text-accent-foreground"
        )}
      >
        {compact ? (
          <ProductArt name={run.art} className="size-8" />
        ) : (
          <span className="min-w-0 truncate">{run.title}</span>
        )}
        <ChevronDownIcon aria-hidden className="size-4 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-72">
        {runs.map((entry) => (
          <DropdownMenuItem key={entry.id} onSelect={() => onSelect(entry.id)}>
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary-3">
              <ProductArt name={entry.art} className="size-7" />
            </span>
            <span className="min-w-0 flex-1 truncate font-medium">
              {entry.title}
            </span>
            <StateTag state={entry.state} guest={entry.guest} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export type View = "chat" | "result"

export function ViewPicker({
  view,
  onViewChange,
}: {
  view: View
  onViewChange: (view: View) => void
}) {
  return (
    <ToggleGroup
      aria-label="View"
      spacing={0}
      deselectable={false}
      value={[view]}
      onValueChange={([value]) => onViewChange(value as View)}
      className="relative w-full rounded-xl bg-muted p-1"
    >
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/2)] rounded-lg bg-primary transition-transform duration-200 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateX(${view === "chat" ? 0 : 100}%)` }}
      />
      {(["chat", "result"] as const).map((value) => (
        <ToggleGroupItem
          key={value}
          value={value}
          className="relative h-8 flex-1 press rounded-lg! bg-transparent! capitalize aria-pressed:text-primary-foreground"
        >
          {value}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
