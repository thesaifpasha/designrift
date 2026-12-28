"use client"

import {
  ArrowUpIcon,
  CheckIcon,
  LoaderIcon,
  WorkflowIcon,
  XIcon,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

import { PRIMARY } from "./parts"
import { LOOP, Tile } from "./showcase-tiles"
import { useReducedMotion } from "./use-reduced-motion"

type Step = {
  title: string
  note: string
  result: string
  tool: string
  input: string
}
type Job = {
  request: string
  steps: [Step, Step, Step, Step]
  ask: { title: string; detail: string }
  done: string
}

const JOBS: Job[] = [
  {
    request: "Three mugs arrived cracked this week. Make it right.",
    steps: [
      {
        title: "Find the bad batch",
        note: "Search this week's orders for cracked mugs",
        result: "6 orders",
        tool: "orders.search",
        input: "product: stoneware mug, issue: cracked",
      },
      {
        title: "Read the refund policy",
        note: "See what we owe for breakage in transit",
        result: "Full refund",
        tool: "docs.read",
        input: "policy: damaged in transit",
      },
      {
        title: "Write to the customers",
        note: "One short apology for each order",
        result: "6 drafts",
        tool: "email.draft",
        input: "orders: 6, tone: short and sorry",
      },
      {
        title: "Send the refunds",
        note: "Only after you say yes",
        result: "$252 sent",
        tool: "payments.refund",
        input: "orders: 6, amount: $252",
      },
    ],
    ask: {
      title: "Refund 6 orders, $252 in total?",
      detail: "The money goes back to each card today.",
    },
    done: "Six customers have their money back and an apology.",
  },
  {
    request: "Linen napkins are almost gone. Order more.",
    steps: [
      {
        title: "Check the last four weeks",
        note: "See how fast the napkins sell",
        result: "36 sets sold",
        tool: "sales.read",
        input: "product: linen napkins, weeks: 4",
      },
      {
        title: "Ask for a price",
        note: "Get a quote from the mill in Porto",
        result: "$18 a set",
        tool: "supplier.quote",
        input: "supplier: Porto linen, sets: 60",
      },
      {
        title: "Prepare the order",
        note: "Enough to last until December",
        result: "60 sets",
        tool: "purchases.draft",
        input: "sets: 60, arrive by: Oct 22",
      },
      {
        title: "Place the order",
        note: "Only after you say yes",
        result: "$1,080 paid",
        tool: "purchases.send",
        input: "sets: 60, amount: $1,080",
      },
    ],
    ask: {
      title: "Order 60 sets for $1,080?",
      detail: "They arrive on October 22.",
    },
    done: "Sixty sets are on their way from Porto.",
  },
]

const GATE = 3
/** How long each step works, in ms. Step GATE starts after approval. */
const WORK = [3200, 2800, 3400, 2600]
const REST = 10_000

type Run = {
  id: number
  job: Job
  /** The step being worked on. 4 means finished. */
  step: number
  answer: "none" | "yes" | "no"
}

const next = (run: Run): Run => ({
  id: run.id + 1,
  job: JOBS[(JOBS.indexOf(run.job) + 1) % JOBS.length],
  step: 0,
  answer: "none",
})

/** An agent at work. It stops for your approval, then carries on. */
export function AgentTile({
  still,
  className,
}: {
  /** Holds the work where it is. */
  still?: boolean
  className?: string
}) {
  const reduced = useReducedMotion()
  const [run, setRun] = useState<Run>({
    id: 0,
    job: JOBS[0],
    step: 1,
    answer: "none",
  })
  /** What remains of this step, so holding still loses no time. */
  const left = useRef<{ run: Run; ms: number } | null>(null)
  const { id, job, step, answer } = run
  const waiting = step === GATE && answer === "none"
  const over = step === 4 || answer === "no"

  useEffect(() => {
    if (waiting || (over && reduced)) return
    if (left.current?.run !== run) {
      left.current = {
        run,
        ms: over ? REST : reduced ? 0 : WORK[run.step],
      }
    }
    if (still) return
    const { ms } = left.current
    const from = performance.now()
    const timer = setTimeout(
      () => setRun(over ? next(run) : { ...run, step: run.step + 1 }),
      ms
    )
    return () => {
      clearTimeout(timer)
      left.current = { run, ms: ms - (performance.now() - from) }
    }
  }, [run, waiting, over, reduced, still])

  const status = waiting ? "Waiting for you" : over ? "Finished" : "Working"

  return (
    <Tile
      className={cn(
        "flex flex-col gap-4 border-primary-6 bg-primary-2 text-primary-12 @2xl:p-5",
        className
      )}
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden
          className="grid size-8 place-items-center rounded-[min(var(--radius-md),0.625rem)] bg-primary text-primary-foreground"
        >
          <WorkflowIcon className="size-4" />
        </span>
        <h3 className="font-semibold">Shop agent</h3>
        <p
          role="status"
          className={cn(
            "ml-auto flex h-6 items-center gap-1.5 rounded-4xl px-2.5 text-xs font-medium transition-colors",
            waiting
              ? "bg-highlight text-highlight-foreground"
              : "bg-primary-4 text-primary-12"
          )}
        >
          <span
            aria-hidden
            className={cn(
              "size-1.5 rounded-full bg-current",
              !over && !waiting && "motion-safe:animate-pulse",
              LOOP
            )}
          />
          {status}
        </p>
      </div>

      <div
        key={id}
        className="flex flex-1 flex-col justify-between gap-4 transition-opacity duration-250 ease-out starting:opacity-0"
      >
        <Bubble align="end" className="max-w-[88%]">
          <BubbleContent>{job.request}</BubbleContent>
        </Bubble>
        <ol className="grid">
          {job.steps.map(({ title, note, result }, index) => {
            const done = index < step
            const now = index === step && !over && !waiting
            return (
              <li
                key={title}
                aria-current={now ? "step" : undefined}
                className="flex h-9 items-center gap-3 @2xl:h-14"
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors",
                    done
                      ? "border-primary bg-primary text-primary-foreground"
                      : now
                        ? "border-primary"
                        : "border-primary-7"
                  )}
                >
                  {done && (
                    <CheckIcon
                      strokeWidth={3.5}
                      className="size-3 transition-[opacity,scale] duration-200 ease-out starting:scale-90 starting:opacity-0"
                    />
                  )}
                  {now && (
                    <span
                      className={cn(
                        "size-1.5 rounded-full bg-primary motion-safe:animate-pulse",
                        LOOP
                      )}
                    />
                  )}
                </span>
                <span
                  className={cn(
                    "min-w-0 flex-1 transition-opacity",
                    !done && !now && "opacity-65"
                  )}
                >
                  <span className="block truncate font-medium">{title}</span>
                  <span className="hidden truncate text-xs @2xl:block">
                    {note}
                  </span>
                </span>
                <span
                  className={cn(
                    "text-xs font-medium tabular-nums transition-opacity duration-200",
                    !done && "opacity-0"
                  )}
                >
                  {result}
                </span>
              </li>
            )
          })}
        </ol>
        <div className="grid h-29 rounded-lg border border-primary-6 bg-card text-card-foreground">
          <div
            key={waiting ? "ask" : over ? "over" : step}
            className="flex flex-col justify-between p-4 transition-opacity duration-200 ease-out starting:opacity-0"
          >
            {waiting ? (
              <>
                <div>
                  <p className="truncate font-semibold">{job.ask.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {job.ask.detail}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className={cn(PRIMARY, "px-3.5")}
                    onClick={() => setRun({ ...run, answer: "yes" })}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setRun({ ...run, answer: "no" })}
                  >
                    Decline
                  </Button>
                </div>
              </>
            ) : over ? (
              <>
                <p className="flex items-start gap-2 font-medium">
                  {answer === "no" ? (
                    <XIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
                  ) : (
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
                  )}
                  {answer === "no"
                    ? "Nothing was sent. The drafts are saved."
                    : job.done}
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-fit"
                  onClick={() => setRun(next(run))}
                >
                  Next task
                </Button>
              </>
            ) : (
              <ToolCall step={job.steps[step]} duration={WORK[step]} />
            )}
          </div>
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          const form = event.currentTarget
          const text = String(new FormData(form).get("task")).trim()
          if (!text) return
          setRun({
            ...next(run),
            job: { ...next(run).job, request: text },
          })
          form.reset()
        }}
      >
        <InputGroup className="border-primary-7 bg-card">
          <InputGroupInput
            name="task"
            autoComplete="off"
            aria-label="Give the agent a task"
            placeholder="Give it another task"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="submit"
              size="icon-xs"
              variant="default"
              aria-label="Send"
              className={PRIMARY}
            >
              <ArrowUpIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </Tile>
  )
}

function ToolCall({ step, duration }: { step: Step; duration: number }) {
  return (
    <>
      <div className="min-w-0">
        <p className="flex items-center gap-2 font-mono text-xs font-medium">
          <LoaderIcon
            aria-hidden
            className={cn(
              "size-3.5 text-primary motion-safe:animate-spin",
              LOOP
            )}
          />
          {step.tool}
        </p>
        <p className="mt-2 truncate font-mono text-xs text-muted-foreground">
          {step.input}
        </p>
      </div>
      <span aria-hidden className="h-1 overflow-hidden rounded-full bg-muted">
        <span
          className={cn(
            "block h-full rounded-full bg-primary motion-safe:animate-in motion-safe:slide-in-from-left-full",
            LOOP
          )}
          style={{
            animationDuration: `${duration}ms`,
            animationTimingFunction: "linear",
          }}
        />
      </span>
    </>
  )
}
