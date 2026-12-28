"use client"

import {
  CheckIcon,
  FileTextIcon,
  LoaderIcon,
  MinusIcon,
  PlusIcon,
  SquareIcon,
  XIcon,
} from "lucide-react"
import { memo, useState } from "react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Message, MessageContent } from "@/components/ui/message"
import { Progress } from "@/components/ui/progress"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"
import { cn } from "@/lib/utils"

import type { Block, Run } from "./agent-runs"

/** past: over. now: playing. held: playing when the run was stopped. */
type Phase = "past" | "now" | "held"
type Of<Kind extends Block["kind"]> = Extract<Block, { kind: Kind }>

const box = "rounded-lg border bg-card text-card-foreground"

/** Unread words already take their space, so nothing moves as they appear. */
function Words({ text, shown }: { text: string; shown: number }) {
  if (shown === Infinity) return text
  return text.split(" ").map((word, index) => (
    <span
      key={index}
      className={cn(
        "transition-opacity duration-200",
        index > shown && "opacity-0"
      )}
    >
      {word}{" "}
    </span>
  ))
}

function Request({ block }: { block: Of<"user"> }) {
  return (
    <Message align="end">
      <MessageContent>
        <Bubble align="end">
          <BubbleContent>{block.text}</BubbleContent>
        </Bubble>
        {!!block.files?.length && (
          <ul className="flex flex-wrap justify-end gap-1.5">
            {block.files.map((file) => (
              <li
                key={file}
                className="flex h-7 items-center gap-1.5 rounded-md border bg-card px-2 text-xs font-medium"
              >
                <FileTextIcon aria-hidden className="size-3.5 text-primary" />
                {file}
              </li>
            ))}
          </ul>
        )}
      </MessageContent>
    </Message>
  )
}

function Thinking({
  block,
  phase,
  tick,
}: {
  block: Of<"think">
  phase: Phase
  tick: number
}) {
  return (
    <Trace>
      <TraceCollapsible defaultOpen={phase !== "past"}>
        <TraceCollapsibleTrigger>
          <TraceLine status={phase === "now" ? "running" : undefined}>
            <TraceTitle>
              {phase === "now" ? "Thinking" : "Thought for 4 seconds"}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Words text={block.text} shown={phase === "past" ? Infinity : tick} />
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}

/** Marks a step or a call: finished, playing, failed, stopped or still to come. */
function Mark({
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
        state === "now" && "bg-primary-4 text-primary-12",
        state === "failed" && "bg-destructive text-background",
        state === "held" && "bg-muted text-muted-foreground",
        state === "next" && "inset-ring-2 inset-ring-border"
      )}
    >
      {state === "done" && (
        <CheckIcon
          strokeWidth={3.5}
          className="transition-[opacity,scale] duration-200 ease-out starting:scale-90 starting:opacity-0"
        />
      )}
      {state === "now" && <LoaderIcon className="motion-safe:animate-spin" />}
      {state === "failed" && <XIcon strokeWidth={3.5} />}
      {state === "held" && <SquareIcon className="fill-current" />}
    </span>
  )
}

function Plan({ block, run }: { block: Of<"plan">; run: Run }) {
  const ends = block.steps.map(({ until }) =>
    run.blocks.findIndex(({ id }) => id === until)
  )
  const current = ends.findIndex((end) => end >= run.at)
  const done = ends.filter((end) => end !== -1 && end < run.at).length
  return (
    <section className={cn(box, "border-primary-6 bg-primary-2 p-4")}>
      <h4 className="flex justify-between gap-3 text-sm font-semibold">
        Plan
        <span className="font-medium text-primary-11 tabular-nums">
          {done} of {ends.length}
        </span>
      </h4>
      <ol className="mt-3 grid gap-2.5 text-sm">
        {block.steps.map(({ title }, index) => {
          const end = ends[index]
          const over = end !== -1 && end < run.at
          const now = index === current
          return (
            <li
              key={title}
              aria-current={now ? "step" : undefined}
              className="flex items-center gap-3"
            >
              <Mark
                state={
                  over
                    ? "done"
                    : now && run.state === "working"
                      ? "now"
                      : now && run.state === "stopped"
                        ? "held"
                        : "next"
                }
              />
              <span
                className={cn(
                  "transition-opacity",
                  now && "font-medium",
                  end === -1 && "line-through",
                  !over && !now && "opacity-65"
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

function ToolCall({ block, phase }: { block: Of<"tool">; phase: Phase }) {
  const over = phase === "past"
  return (
    <section
      aria-label={block.name}
      className={cn(
        box,
        "overflow-hidden",
        over && block.failed && "border-destructive/40"
      )}
    >
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger className="w-full gap-3 rounded-none px-4 py-3 text-sm text-foreground hover:bg-accent focus-visible:ring-inset [&>[data-slot=trace-icon]]:ml-auto">
          <Mark
            state={
              phase === "now"
                ? "now"
                : phase === "held"
                  ? "held"
                  : block.failed
                    ? "failed"
                    : "done"
            }
          />
          <span className="truncate font-mono text-xs font-medium">
            {block.name}
          </span>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="m-0 border-t border-l-0 p-0">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 px-4 py-3 font-mono text-xs">
            {Object.entries(block.input).map(([key, value]) => (
              <div key={key} className="contents">
                <dt>{key}</dt>
                <dd className="text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
          <p
            className={cn(
              "flex min-h-10 items-center gap-2 border-t px-4 py-2 text-sm",
              over && !block.failed && "text-success",
              over && block.failed && "text-destructive"
            )}
          >
            {over
              ? block.output
              : phase === "held"
                ? "Stopped"
                : "Waiting for an answer"}
          </p>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </section>
  )
}

const FILLS = [
  { dot: "bg-chart-1", bar: "[&_[data-slot=progress-indicator]]:bg-chart-1" },
  { dot: "bg-chart-2", bar: "[&_[data-slot=progress-indicator]]:bg-chart-2" },
  { dot: "bg-chart-3", bar: "[&_[data-slot=progress-indicator]]:bg-chart-3" },
]

function Helpers({
  block,
  phase,
  tick,
}: {
  block: Of<"helpers">
  phase: Phase
  tick: number
}) {
  return (
    <section className={cn(box, "p-4")}>
      <h4 className="text-sm font-semibold">
        {block.helpers.length} helpers in parallel
      </h4>
      <ul className="mt-3 grid gap-3 @lg/chat:grid-cols-3">
        {block.helpers.map(({ name, task, result, ticks }, index) => {
          const share = phase === "past" ? 1 : Math.min(1, tick / ticks)
          return (
            <li key={name} className="grid min-w-0 gap-1.5 text-sm">
              <span className="flex items-center gap-2 font-medium">
                <span
                  aria-hidden
                  className={cn("size-2 rounded-full", FILLS[index].dot)}
                />
                {name}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {share === 1 ? result : task}
              </span>
              <Progress
                aria-label={`${name} progress`}
                value={Math.round(share * 100)}
                className={FILLS[index].bar}
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Diff({ block }: { block: Of<"diff"> }) {
  const [kept, setKept] = useState(true)
  const lines = [
    ...block.removed.map((text) => ({ text, added: false })),
    ...block.added.map((text) => ({ text, added: true })),
  ]
  return (
    <section className={cn(box, "overflow-hidden")}>
      <div className="flex items-center gap-2 py-2 pr-2 pl-4 text-xs">
        <h4 className="min-w-0 truncate font-mono font-medium">{block.file}</h4>
        <span className="font-medium text-success tabular-nums">
          +{block.added.length}
        </span>
        <span className="font-medium text-destructive tabular-nums">
          -{block.removed.length}
        </span>
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto"
          onClick={() => setKept(!kept)}
        >
          {kept ? "Undo" : "Apply again"}
        </Button>
      </div>
      <ul
        className={cn(
          "border-t py-1.5 font-mono text-xs transition-opacity",
          !kept && "opacity-50"
        )}
      >
        {lines.map(({ text, added }) => {
          const Sign = added ? PlusIcon : MinusIcon
          return (
            <li
              key={text}
              className={cn(
                "flex gap-2.5 px-4 py-1 leading-relaxed text-foreground",
                added ? "bg-success/15" : "bg-destructive/10"
              )}
            >
              <Sign
                aria-label={added ? "Added" : "Removed"}
                className={cn(
                  "mt-1 size-3 shrink-0",
                  added ? "text-success" : "text-destructive"
                )}
              />
              {text}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Approval({
  block,
  run,
  onAnswer,
}: {
  block: Of<"approval">
  run: Run
  onAnswer: (approved: boolean) => void
}) {
  return (
    <section
      className={cn(
        "rounded-lg border p-4 text-sm transition-colors",
        run.answer
          ? "bg-card text-card-foreground"
          : "border-highlight bg-highlight text-highlight-foreground"
      )}
    >
      <h4 className="text-base font-semibold text-balance">{block.title}</h4>
      <p className="mt-0.5">{block.detail}</p>
      <div className="mt-4 flex h-9 items-center gap-2">
        {run.answer ? (
          <p className="flex items-center gap-2 font-medium">
            <Mark state={run.answer === "approved" ? "done" : "failed"} />
            {run.answer === "approved"
              ? run.auto
                ? "Approved by your settings"
                : "You approved this"
              : "You declined this"}
          </p>
        ) : (
          <>
            <Button
              onClick={() => onAnswer(true)}
              className="bg-highlight-foreground px-4 text-highlight hover:bg-highlight-foreground/90 active:bg-highlight-foreground/80"
            >
              Approve
            </Button>
            <Button
              variant="ghost"
              onClick={() => onAnswer(false)}
              className="border-current/40 px-4 hover:bg-highlight-hover hover:text-highlight-foreground active:bg-highlight-active dark:hover:bg-highlight-hover"
            >
              Decline
            </Button>
          </>
        )}
      </div>
    </section>
  )
}

export const AgentBlock = memo(function AgentBlock({
  block,
  phase,
  tick,
  run,
  onAnswer,
}: {
  block: Block
  phase: Phase
  tick: number
  /** Only for blocks that show the state of the whole run. */
  run?: Run
  onAnswer: (approved: boolean) => void
}) {
  switch (block.kind) {
    case "user":
      return <Request block={block} />
    case "think":
      return <Thinking block={block} phase={phase} tick={tick} />
    case "plan":
      return run && <Plan block={block} run={run} />
    case "tool":
      return <ToolCall block={block} phase={phase} />
    case "helpers":
      return <Helpers block={block} phase={phase} tick={tick} />
    case "diff":
      return <Diff block={block} />
    case "approval":
      return run && <Approval block={block} run={run} onAnswer={onAnswer} />
    case "text":
      return (
        <p className="max-w-prose text-sm leading-relaxed text-pretty">
          <Words text={block.text} shown={phase === "past" ? Infinity : tick} />
        </p>
      )
  }
})
