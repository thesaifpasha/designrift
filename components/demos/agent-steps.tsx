"use client"

import {
  CheckIcon,
  LoaderIcon,
  MinusIcon,
  PlusIcon,
  SquareIcon,
  XIcon,
} from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
} from "@/components/ui/trace"
import { cn } from "@/lib/utils"

import type { Block, Fact, Plan, RunState } from "./agent-runs"
import { CALL_TICKS } from "./use-agent-runs"

/** past: over. now: playing. held: playing when the run was stopped. */
export type Phase = "past" | "now" | "held"
export type Of<Kind extends Block["kind"]> = Extract<Block, { kind: Kind }>

/** Marks a step or a call: finished, playing, failed, stopped or still to come. */
export function Mark({
  state,
}: {
  state: "done" | "now" | "failed" | "held" | "next"
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-full transition-colors [&_svg]:size-3",
        state === "done" && "bg-primary text-primary-foreground",
        state === "now" && "bg-primary-5 text-primary-12",
        state === "failed" && "bg-destructive text-background",
        state === "held" && "bg-muted text-muted-foreground",
        state === "next" && "inset-ring-2 inset-ring-primary-7"
      )}
    >
      {state === "done" && (
        <CheckIcon
          strokeWidth={3.5}
          className="transition-[opacity,scale] duration-200 ease-out starting:scale-90 starting:opacity-0 motion-reduce:starting:scale-100"
        />
      )}
      {state === "now" && <LoaderIcon className="motion-safe:animate-spin" />}
      {state === "failed" && <XIcon strokeWidth={3.5} />}
      {state === "held" && <SquareIcon className="fill-current" />}
    </span>
  )
}

export function PlanBlock({ plan, state }: { plan: Plan; state: RunState }) {
  return (
    <section className="rounded-xl border border-primary-6 bg-primary-3 p-4 text-sm text-primary-12">
      <div className="flex items-end justify-between gap-3">
        <h4 className="font-semibold">Plan</h4>
        <p className="headline text-5xl leading-none tabular-nums">
          {plan.done}
          <span className="text-2xl">/{plan.steps.length}</span>
        </p>
      </div>
      <ol className="mt-3 grid gap-x-4 gap-y-2 @lg/chat:grid-cols-2">
        {plan.steps.map(({ title, over, dropped }, index) => {
          const now = index === plan.current
          return (
            <li
              key={title}
              aria-current={now ? "step" : undefined}
              className="flex min-w-0 items-center gap-2.5"
            >
              <Mark
                state={
                  over
                    ? "done"
                    : now && state === "working"
                      ? "now"
                      : now && state === "stopped"
                        ? "held"
                        : "next"
                }
              />
              <span
                className={cn(
                  "truncate",
                  now && "font-semibold",
                  dropped && "line-through"
                )}
              >
                {title}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

const FILLS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
]

function Facts({ facts }: { facts: Fact[] }) {
  return (
    <dl className="grid gap-2 border-t px-4 py-3 text-xs">
      {facts.map(({ label, value, share }, index) => (
        <div key={label}>
          <div className="flex justify-between gap-3">
            <dt className="truncate">{label}</dt>
            <dd className="font-semibold tabular-nums">{value}</dd>
          </div>
          {share !== undefined && (
            <span
              aria-hidden
              className={cn(
                "mt-1 block h-2 rounded-sm",
                FILLS[index % FILLS.length]
              )}
              style={{ width: `${share * 100}%` }}
            />
          )}
        </div>
      ))}
    </dl>
  )
}

/** Open while it works, then one line. Open it again to read the result. */
export function ToolsBlock({
  block,
  phase,
  tick,
}: {
  block: Of<"tools">
  phase: Phase
  tick: number
}) {
  const [chosen, setChosen] = useState<boolean | null>(null)
  const over = phase === "past"
  const running = Math.floor(tick / CALL_TICKS)
  const failed = block.calls.some((call) => call.failed)
  return (
    <section
      aria-label={block.title}
      className="overflow-hidden rounded-xl border bg-card text-sm text-card-foreground"
    >
      <TraceCollapsible open={chosen ?? !over} onOpenChange={setChosen}>
        <TraceCollapsibleTrigger className="w-full gap-2.5 rounded-xl px-4 py-2.5 text-card-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-inset">
          <Mark state={over ? "done" : phase === "held" ? "held" : "now"} />
          <span className="min-w-0 flex-1 truncate font-medium">
            {block.title}
          </span>
          <span
            className={cn(
              "shrink-0 text-xs",
              failed && over ? "text-destructive" : "opacity-75"
            )}
          >
            {failed && over
              ? "1 failed"
              : over && block.calls.length === 1
                ? block.calls[0].output
                : `${block.calls.length} ${block.calls.length === 1 ? "tool" : "tools"}`}
          </span>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="m-0 border-l-0 p-0 text-card-foreground">
          <ul className="grid gap-1.5 border-t px-4 py-3 text-xs">
            {block.calls.map(({ name, output, failed }, index) => {
              const ended = over || index < running
              return (
                <li key={name} className="flex h-5 items-center gap-2.5">
                  <span className="truncate font-mono">{name}</span>
                  <span
                    className={cn(
                      "ml-auto flex min-w-0 items-center gap-1.5 truncate font-medium transition-opacity duration-200",
                      !ended && "opacity-0",
                      failed && "text-destructive"
                    )}
                  >
                    {output}
                  </span>
                </li>
              )
            })}
          </ul>
          {over && block.facts && <Facts facts={block.facts} />}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </section>
  )
}

const HELPERS = [
  { tile: "bg-primary-3 text-primary-12", fill: "bg-primary-5" },
  {
    tile: "bg-secondary text-secondary-foreground",
    fill: "bg-secondary-active",
  },
  { tile: "bg-primary-3 text-primary-12", fill: "bg-primary-5" },
]

/** Each tile fills up while its helper works. */
export function HelpersBlock({
  block,
  phase,
  tick,
}: {
  block: Of<"helpers">
  phase: Phase
  tick: number
}) {
  return (
    <section aria-label={`${block.helpers.length} helpers side by side`}>
      <ul className="flex gap-2">
        {block.helpers.map(({ name, task, result, ticks }, index) => {
          const share = phase === "past" ? 1 : Math.min(1, tick / ticks)
          return (
            <li
              key={name}
              className={cn(
                "relative isolate flex h-28 min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-xl p-3 text-xs",
                HELPERS[index].tile
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute inset-0 -z-10 origin-bottom",
                  HELPERS[index].fill
                )}
                style={{ transform: `scaleY(${share})` }}
              />
              <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                <span className="truncate">{name}</span>
                {share === 1 && <CheckIcon aria-hidden className="size-4" />}
              </span>
              <span>
                <span className="headline text-3xl leading-none tabular-nums">
                  {Math.round(share * 100)}%
                </span>
                <span className="mt-1 block truncate">
                  {share === 1 ? result : task}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function DiffBlock({ block }: { block: Of<"diff"> }) {
  const [kept, setKept] = useState(true)
  const lines = [
    ...block.removed.map((text) => ({ text, added: false })),
    ...block.added.map((text) => ({ text, added: true })),
  ]
  return (
    <section className="overflow-hidden rounded-xl border bg-card text-card-foreground">
      <div className="flex items-center gap-2 py-1.5 pr-2 pl-4 text-sm">
        <h4 className="min-w-0 truncate font-medium">{block.file}</h4>
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto"
          onClick={() => setKept(!kept)}
        >
          {kept ? "Undo" : "Apply again"}
        </Button>
      </div>
      <ul className={cn("text-xs transition-opacity", !kept && "opacity-50")}>
        {lines.map(({ text, added }) => {
          const Sign = added ? PlusIcon : MinusIcon
          return (
            <li
              key={text}
              className={cn(
                "flex gap-2.5 px-4 py-1.5 leading-relaxed text-foreground",
                added ? "bg-success/20" : "bg-destructive/10 line-through"
              )}
            >
              <Sign
                aria-label={added ? "Added" : "Removed"}
                className="mt-1 size-3 shrink-0"
              />
              {text}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
