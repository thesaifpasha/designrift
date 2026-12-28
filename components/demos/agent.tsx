"use client"

import {
  ArrowDownIcon,
  CheckIcon,
  ChevronDownIcon,
  LoaderIcon,
  PlayIcon,
  SquareIcon,
} from "lucide-react"
import { useCallback, useLayoutEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { AgentBlock } from "./agent-blocks"
import { AgentComposer } from "./agent-composer"
import { AgentResult } from "./agent-result"
import type { Run, RunState } from "./agent-runs"
import { useAgentRuns } from "./use-agent-runs"
import { useReducedMotion } from "./use-reduced-motion"

const STATES: Record<RunState, string> = {
  working: "Working",
  waiting: "Waiting for you",
  done: "Done",
  stopped: "Stopped",
}

function StateMark({ state }: { state: RunState }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-full transition-colors [&_svg]:size-3 [&_svg]:text-current!",
        state === "working" && "bg-primary text-primary-foreground",
        state === "waiting" && "bg-highlight text-highlight-foreground",
        state === "done" && "bg-success text-success-foreground",
        state === "stopped" && "bg-muted text-muted-foreground"
      )}
    >
      {state === "working" && (
        <LoaderIcon className="motion-safe:animate-spin" />
      )}
      {state === "waiting" && (
        <span className="size-1.5 rounded-full bg-current" />
      )}
      {state === "done" && <CheckIcon strokeWidth={3.5} />}
      {state === "stopped" && <SquareIcon className="fill-current" />}
    </span>
  )
}

function RunLabel({ run }: { run: Run }) {
  return (
    <>
      <StateMark state={run.state} />
      <span className="min-w-0 flex-1 text-left leading-tight">
        <span className="block truncate font-medium">{run.title}</span>
        <span className="block text-xs opacity-75">{STATES[run.state]}</span>
      </span>
    </>
  )
}

/** Follows the end of the log until the reader scrolls up. */
function useFollow(run: Run) {
  const log = useRef<HTMLDivElement>(null)
  const last = useRef({ top: 0, run: run.id, at: run.at })
  const following = useRef(true)
  const [atEnd, setAtEnd] = useState(true)
  const still = useReducedMotion()

  const toEnd = useCallback(
    (smooth: boolean) => {
      const el = log.current
      following.current = true
      el?.scrollTo({
        top: el.scrollHeight,
        behavior: smooth && !still ? "smooth" : "instant",
      })
    },
    [still]
  )

  useLayoutEffect(() => {
    const switched = last.current.run !== run.id
    last.current.run = run.id
    if (switched) toEnd(false)
    else if (following.current) toEnd(true)
  }, [run.id, run.at, run.state, toEnd])

  const onScroll = () => {
    const el = log.current
    if (!el) return
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 40
    if (near) following.current = true
    else if (el.scrollTop < last.current.top) following.current = false
    last.current.top = el.scrollTop
    setAtEnd(near || following.current)
  }

  return { log, onScroll, atEnd, toEnd }
}

/** An agent that runs errands for the shop and asks before it spends money. */
export function AgentDemo() {
  const { runs, run, dispatch } = useAgentRuns()
  const { log, onScroll, atEnd, toEnd } = useFollow(run)
  const [view, setView] = useState("chat")

  const answer = useCallback(
    (approved: boolean) => dispatch({ type: "answer", id: run.id, approved }),
    [dispatch, run.id]
  )
  const shown = run.blocks.slice(0, run.at + 1)

  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <div className="flex h-full">
        <aside
          aria-label="Runs"
          className="hidden w-58 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-3 text-sm text-sidebar-foreground @5xl:flex @min-[85rem]:w-68"
        >
          <h2 className="px-2 pt-1 pb-3 font-semibold">Runs</h2>
          <ul className="grid grid-cols-1 gap-1 overflow-y-auto p-0.5">
            {runs.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  aria-current={entry.id === run.id ? "true" : undefined}
                  onClick={() => dispatch({ type: "select", id: entry.id })}
                  className="flex h-14 w-full press items-center gap-3 rounded-lg px-3 outline-none [--press:0.985] hover:bg-sidebar-accent/60 focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 aria-[current=true]:bg-sidebar-accent aria-[current=true]:text-sidebar-accent-foreground"
                >
                  <RunLabel run={entry} />
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <main
          className={cn(
            "relative min-w-0 flex-1 flex-col",
            view === "chat" ? "flex" : "hidden @5xl:flex"
          )}
        >
          <Header run={run} runs={runs} dispatch={dispatch}>
            <ViewPicker view={view} onViewChange={setView} />
          </Header>
          <div
            ref={log}
            role="log"
            aria-label={run.title}
            tabIndex={0}
            onScroll={onScroll}
            className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
          >
            <div className="@container/chat mx-auto grid max-w-2xl gap-5 px-4 py-6">
              {shown.map((block, index) => {
                const now = index === run.at
                const whole = block.kind === "plan" || block.kind === "approval"
                return (
                  <div
                    key={`${run.id}-${block.id}`}
                    className={cn(
                      "min-w-0",
                      now &&
                        "transition-[opacity,translate] duration-250 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0"
                    )}
                  >
                    <AgentBlock
                      block={block}
                      phase={
                        !now ? "past" : run.state === "stopped" ? "held" : "now"
                      }
                      tick={now ? run.tick : 0}
                      run={whole ? run : undefined}
                      onAnswer={answer}
                    />
                  </div>
                )
              })}
              {run.state === "stopped" && (
                <Button
                  variant="outline"
                  className="w-fit"
                  onClick={() => dispatch({ type: "resume", id: run.id })}
                >
                  <PlayIcon data-icon="inline-start" />
                  Continue
                </Button>
              )}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-2xl shrink-0 px-4 pt-2 pb-4">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => toEnd(true)}
              className={cn(
                "absolute -top-10 left-1/2 -translate-x-1/2 border-border transition-[opacity,visibility] duration-200",
                atEnd && "invisible opacity-0"
              )}
            >
              <ArrowDownIcon data-icon="inline-start" />
              Latest
            </Button>
            <AgentComposer
              working={run.state === "working"}
              onStop={() => dispatch({ type: "stop", id: run.id })}
              onSend={(text, files, auto) => {
                dispatch({ type: "start", text, files, auto })
                setView("chat")
              }}
            />
          </div>
        </main>

        <aside
          aria-label="Result"
          className={cn(
            "min-w-0 flex-1 flex-col bg-muted/40 @5xl:flex @5xl:w-80 @5xl:flex-none @5xl:border-l @min-[85rem]:w-96",
            view === "result" ? "flex" : "hidden"
          )}
        >
          <Header run={run} runs={runs} dispatch={dispatch} narrow>
            <ViewPicker view={view} onViewChange={setView} />
          </Header>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <AgentResult key={run.id} run={run} />
          </div>
        </aside>
      </div>
    </div>
  )
}

function ViewPicker({
  view,
  onViewChange,
}: {
  view: string
  onViewChange: (view: string) => void
}) {
  return (
    <ToggleGroup
      aria-label="View"
      size="sm"
      deselectable={false}
      value={[view]}
      onValueChange={([value]) => onViewChange(value)}
      className="shrink-0 gap-0.5 @5xl:hidden"
    >
      <ToggleGroupItem value="chat">Chat</ToggleGroupItem>
      <ToggleGroupItem value="result">Result</ToggleGroupItem>
    </ToggleGroup>
  )
}

/** The run's name and state. On narrow screens it also switches runs. */
function Header({
  run,
  runs,
  dispatch,
  narrow,
  children,
}: {
  run: Run
  runs: Run[]
  dispatch: ReturnType<typeof useAgentRuns>["dispatch"]
  /** Leave it out where the runs have their own column. */
  narrow?: boolean
  children: React.ReactNode
}) {
  return (
    <header
      className={cn(
        "flex h-16 shrink-0 items-center gap-3 border-b px-4 text-sm",
        narrow && "@5xl:hidden"
      )}
    >
      <div className="hidden min-w-0 flex-1 items-center gap-3 @5xl:flex">
        <RunLabel run={run} />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger className="-ml-2 flex h-12 min-w-0 flex-1 press items-center gap-3 rounded-lg px-2 outline-none [--press:0.985] hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 @5xl:hidden">
          <RunLabel run={run} />
          <ChevronDownIcon aria-hidden className="size-4 opacity-60" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-56">
          {runs.map((entry) => (
            <DropdownMenuItem
              key={entry.id}
              className="gap-3"
              onSelect={() => dispatch({ type: "select", id: entry.id })}
            >
              <RunLabel run={entry} />
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {children}
    </header>
  )
}
