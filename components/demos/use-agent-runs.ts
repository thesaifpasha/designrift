"use client"

import { useEffect, useReducer } from "react"

import { newRun, RUNS, type Block, type Run } from "./agent-runs"
import { useReducedMotion } from "./use-reduced-motion"

const TICK = 60

/** How many ticks a block takes. Text takes one per word. */
function ticks(block: Block, still: boolean) {
  switch (block.kind) {
    case "think":
    case "text":
      return still ? 1 : block.text.split(" ").length + 8
    case "tool":
      return block.failed ? 44 : 32
    case "helpers":
      return Math.max(...block.helpers.map((helper) => helper.ticks)) + 6
    default:
      return 12
  }
}

function advance(run: Run, still: boolean): Run {
  if (run.state !== "working") return run
  if (run.tick + 1 < ticks(run.blocks[run.at], still))
    return { ...run, tick: run.tick + 1 }

  const at = run.at + 1
  if (at === run.blocks.length) return { ...run, at, tick: 0, state: "done" }
  if (run.blocks[at].kind !== "approval") return { ...run, at, tick: 0 }
  return run.auto
    ? { ...run, at: at + 1, tick: 0, answer: "approved" }
    : { ...run, at, tick: 0, state: "waiting" }
}

function answer(run: Run, approved: boolean): Run {
  const block = run.blocks[run.at]
  if (run.state !== "waiting" || block.kind !== "approval") return run
  const next = { ...run, at: run.at + 1, tick: 0, state: "working" as const }
  if (approved) return { ...next, answer: "approved" }
  return {
    ...next,
    answer: "declined",
    blocks: [
      ...run.blocks.slice(0, run.at + 1),
      { id: "declined", kind: "text", text: block.declined },
    ],
  }
}

export type AgentAction =
  | { type: "tick"; still: boolean }
  | { type: "answer"; id: string; approved: boolean }
  | { type: "stop" | "resume" | "select"; id: string }
  | { type: "start"; text: string; files: string[]; auto: boolean }

type State = { runs: Run[]; selected: string }

function reducer(state: State, action: AgentAction): State {
  const change = (id: string, update: (run: Run) => Run) => ({
    ...state,
    runs: state.runs.map((run) => (run.id === id ? update(run) : run)),
  })
  switch (action.type) {
    case "tick":
      return {
        ...state,
        runs: state.runs.map((run) => advance(run, action.still)),
      }
    case "answer":
      return change(action.id, (run) => answer(run, action.approved))
    case "stop":
      return change(action.id, (run) => ({ ...run, state: "stopped" }))
    case "resume":
      return change(action.id, (run) => ({ ...run, state: "working" }))
    case "select":
      return { ...state, selected: action.id }
    case "start": {
      const id = `run-${state.runs.length}`
      return {
        runs: [
          newRun(id, action.text, action.files, action.auto),
          ...state.runs,
        ],
        selected: id,
      }
    }
  }
}

/** Plays every run that is working. The clock rests when none is. */
export function useAgentRuns() {
  const still = useReducedMotion()
  const [state, dispatch] = useReducer(reducer, {
    runs: RUNS,
    selected: RUNS[0].id,
  })
  const working = state.runs.some((run) => run.state === "working")

  useEffect(() => {
    if (!working) return
    const clock = setInterval(() => dispatch({ type: "tick", still }), TICK)
    return () => clearInterval(clock)
  }, [working, still])

  const run = state.runs.find(({ id }) => id === state.selected)!
  return { runs: state.runs, run, dispatch }
}
