"use client"

import { ArrowDownIcon, PlayIcon } from "lucide-react"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
} from "react"

import { ProductArt } from "@/components/graphics/products"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { AgentBlock } from "./agent-blocks"
import { planOf, type Run } from "./agent-runs"
import type { DraftId } from "./agent-sale"
import type { AgentAction } from "./use-agent-runs"
import { useReducedMotion } from "./use-reduced-motion"

/** Follows the end of the log until the reader scrolls up. */
function useFollow(run: Run) {
  const log = useRef<HTMLDivElement>(null)
  const last = useRef({ top: 0, run: run.id })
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

  // Narrow screens hide the log. It goes to the end again when it is back.
  useEffect(() => {
    const el = log.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      if (following.current && el.clientHeight) toEnd(false)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [toEnd])

  const onScroll = () => {
    const el = log.current
    if (!el?.clientHeight) return
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 40
    if (near) following.current = true
    else if (el.scrollTop < last.current.top) following.current = false
    last.current.top = el.scrollTop
    setAtEnd(near || following.current)
  }

  return { log, onScroll, atEnd, toEnd }
}

export function AgentLog({
  run,
  dispatch,
}: {
  run: Run
  dispatch: Dispatch<AgentAction>
}) {
  const { log, onScroll, atEnd, toEnd } = useFollow(run)
  const { id, at, state, blocks, work } = run

  const onAnswer = useCallback(
    (approved: boolean) => dispatch({ type: "answer", id, approved }),
    [dispatch, id]
  )
  const onPick = useCallback(
    (draft: DraftId) =>
      dispatch({ type: "edit", id, change: { draft, headline: undefined } }),
    [dispatch, id]
  )
  const onRetry = useCallback(
    () => dispatch({ type: "retry", id }),
    [dispatch, id]
  )

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={log}
        role="log"
        aria-label={run.title}
        tabIndex={0}
        onScroll={onScroll}
        className="h-full overflow-y-auto overscroll-contain outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        <div className="@container/chat mx-auto flex min-h-full max-w-2xl flex-col justify-end gap-3 p-4">
          {run.guest && (
            <div className="relative isolate flex min-h-36 flex-1 flex-col justify-end overflow-hidden rounded-xl bg-invert p-4 text-sm text-invert-foreground">
              <ProductArt
                name={run.art}
                className="absolute top-2 right-3 -z-10 h-1/2"
              />
              <h3 className="headline text-4xl leading-none">
                You are {run.guest.split(" ")[0]}
              </h3>
              <p className="mt-2">
                A customer writes and the agent answers. Ask it something.
              </p>
            </div>
          )}
          {blocks.slice(0, at + 1).map((block, index) => {
            const now = index === at
            const whole = block.kind === "plan"
            const last = index === blocks.length - 1
            return (
              <div
                key={`${id}-${block.id}`}
                className={cn(
                  "min-w-0",
                  now &&
                    "transition-[opacity,translate] duration-250 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0"
                )}
              >
                <AgentBlock
                  block={block}
                  phase={!now ? "past" : state === "stopped" ? "held" : "now"}
                  tick={now ? run.tick : 0}
                  plan={whole ? (planOf(blocks, at) ?? undefined) : undefined}
                  state={whole ? state : undefined}
                  draft={
                    block.kind === "drafts" && work.kind === "sale"
                      ? work.draft
                      : undefined
                  }
                  onPick={onPick}
                  onAnswer={onAnswer}
                  onRetry={
                    last && block.kind === "text" && block.alt
                      ? onRetry
                      : undefined
                  }
                />
              </div>
            )
          })}
          {state === "stopped" && (
            <Button
              variant="outline"
              className="w-fit"
              onClick={() => dispatch({ type: "resume", id })}
            >
              <PlayIcon data-icon="inline-start" />
              Continue
            </Button>
          )}
        </div>
      </div>
      <Button
        size="sm"
        onClick={() => toEnd(true)}
        className={cn(
          "absolute bottom-2 left-1/2 -translate-x-1/2 bg-invert text-invert-foreground transition-[opacity,visibility] duration-200 hover:bg-invert/90 active:bg-invert/80",
          atEnd && "invisible opacity-0"
        )}
      >
        <ArrowDownIcon data-icon="inline-start" />
        Latest
      </Button>
    </div>
  )
}
