"use client"

import { ArrowRightIcon } from "lucide-react"
import { useCallback, useState } from "react"

import { cn } from "@/lib/utils"

import { AgentComposer } from "./agent-composer"
import {
  RunHeader,
  RunList,
  RunMenu,
  ViewPicker,
  type View,
} from "./agent-list"
import { AgentLog } from "./agent-log"
import { AgentResult } from "./agent-result"
import {
  cuesReached,
  planOf,
  type Change,
  type ResultTab,
  type Run,
} from "./agent-runs"
import { useAgentRuns } from "./use-agent-runs"

/** On narrow screens, what happens in the chat while you see the result. */
function NowStrip({ run, onOpen }: { run: Run; onOpen: () => void }) {
  const block = run.blocks[Math.min(run.at, run.blocks.length - 1)]
  const plan = planOf(run.blocks, run.at)
  const asks = run.state === "waiting" && block.kind === "approval"
  const step = plan?.steps[plan.current]?.title
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "flex h-12 shrink-0 press items-center gap-3 rounded-xl px-4 text-left text-sm font-semibold outline-none [--press:0.985] focus-visible:ring-3 focus-visible:ring-ring/50 @3xl:hidden",
        asks
          ? "bg-highlight text-highlight-foreground hover:bg-highlight-hover active:bg-highlight-active"
          : "bg-secondary text-secondary-foreground hover:bg-secondary-hover active:bg-secondary-active"
      )}
    >
      <span className="min-w-0 flex-1 truncate">
        {asks
          ? block.title
          : run.state === "working" && step
            ? step
            : "Read the conversation"}
      </span>
      {asks && <span className="text-xs">Answer</span>}
      <ArrowRightIcon aria-hidden className="size-4" />
    </button>
  )
}

/** An agent that runs errands for the shop and asks before it spends money. */
export function AgentDemo() {
  const { state, run, dispatch } = useAgentRuns()
  const { runs, selected, auto, model } = state
  // The result is the best part, so phones open on it.
  const [view, setView] = useState<View>("result")
  const [tab, setTab] = useState<ResultTab | null>(null)

  const select = useCallback(
    (id: string) => {
      dispatch({ type: "select", id })
      setTab(null)
    },
    [dispatch]
  )
  const edit = useCallback(
    (change: Change) => dispatch({ type: "edit", id: selected, change }),
    [dispatch, selected]
  )

  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <h2 className="sr-only">Shop agent</h2>
      <div className="flex h-full flex-col gap-3 p-3 @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] @5xl:grid-cols-[11rem_minmax(0,1fr)_45%] @min-[85rem]:grid-cols-[15rem_minmax(0,1fr)_45%]">
        <div className="hidden min-h-0 @5xl:block">
          <RunList runs={runs} selected={selected} onSelect={select} />
        </div>
        <div className="flex shrink-0 gap-2 @3xl:hidden">
          <RunMenu compact run={run} runs={runs} onSelect={select} />
          <ViewPicker view={view} onViewChange={setView} />
        </div>
        <main
          className={cn(
            "min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground @3xl:flex",
            view === "chat" ? "flex" : "hidden"
          )}
        >
          <div className="hidden @3xl:block @5xl:hidden">
            <RunHeader run={run}>
              <RunMenu run={run} runs={runs} onSelect={select} />
            </RunHeader>
          </div>
          <div className="@3xl:hidden @5xl:block">
            <RunHeader run={run} />
          </div>
          <AgentLog run={run} dispatch={dispatch} />
          <AgentComposer
            run={run}
            auto={auto}
            model={model}
            dispatch={dispatch}
            onSent={() => setTab(null)}
          />
        </main>
        <section
          aria-label="Result"
          className={cn(
            "@container/result min-h-0 min-w-0 flex-1 @3xl:block",
            view === "result" ? "block" : "hidden"
          )}
        >
          <AgentResult
            key={run.id}
            work={run.work}
            blocks={run.blocks}
            at={run.at}
            reached={cuesReached(run)}
            state={run.state}
            tab={tab}
            onTabChange={setTab}
            onEdit={edit}
          />
        </section>
        {view === "result" && (
          <NowStrip run={run} onOpen={() => setView("chat")} />
        )}
      </div>
    </div>
  )
}
