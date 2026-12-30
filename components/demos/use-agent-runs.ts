"use client"

import { useEffect, useReducer, type Dispatch } from "react"

import { mugs, napkins, newRun, support } from "./agent-other-runs"
import { answerTo } from "./agent-replies"
import type { Block, Change, Message, Run, Work } from "./agent-runs"
import { launch } from "./agent-sale-run"
import { useReducedMotion } from "./use-reduced-motion"

export const TICK = 60
/** One tool call. */
export const CALL_TICKS = 13

export type Model = "careful" | "quick"
const PACE: Record<Model, number> = { careful: 1, quick: 3 }

export type AgentState = {
  runs: Run[]
  selected: string
  /** Acts without asking first. */
  auto: boolean
  model: Model
  /** Numbers the messages, so every block has its own id. */
  sent: number
}

export type AgentAction =
  | { type: "tick"; still: boolean }
  | { type: "answer"; id: string; approved: boolean }
  | { type: "stop" | "resume" | "select" | "retry"; id: string }
  | { type: "send"; id: string; text: string; files: string[] }
  | { type: "unqueue"; id: string; message: string }
  | { type: "edit"; id: string; change: Change }
  | { type: "settings"; auto?: boolean; model?: Model }

/** How many ticks a block takes. Text takes one per word. */
function length(block: Block, still: boolean) {
  switch (block.kind) {
    case "think":
    case "text":
      return still ? 1 : block.text.split(" ").length + 6
    case "tools":
      return Math.max(
        block.calls.length * CALL_TICKS + 4,
        // The last cursor needs a moment at its place.
        ...(block.cues ?? []).map(({ tick }) => tick + 10)
      )
    case "helpers":
      return Math.max(...block.helpers.map(({ ticks }) => ticks)) + 8
    case "drafts":
      return 56
    default:
      return 12
  }
}

function patch(work: Work, change?: Change): Work {
  if (!change) return work
  const next = { ...work, ...change } as Work
  return next.kind === "sale" && next.done && !next.mailed
    ? { ...next, mailed: next }
    : next
}

/** Starts the block at `at`. A question stops the run unless it acts alone. */
function enter(run: Run, at: number, auto: boolean): Run {
  const block = run.blocks[at]
  const moved = { ...run, at, tick: 0 }
  if (!block) return { ...moved, state: "done" }
  if (block.kind !== "approval") return { ...moved, state: "working" }
  if (!auto) return { ...moved, state: "waiting" }
  const blocks = run.blocks.with(at, { ...block, answer: "auto" })
  return enter({ ...moved, blocks }, at + 1, auto)
}

function advance(run: Run, still: boolean, { auto, model }: AgentState): Run {
  if (run.state !== "working") return run
  const block = run.blocks[run.at]
  const tick = run.tick + PACE[model]
  const spent = run.spent + 1
  if (tick < length(block, still)) return { ...run, spent, tick }
  const work = patch(run.work, block.change)
  return enter({ ...run, spent, work }, run.at + 1, auto)
}

function answer(run: Run, approved: boolean, auto: boolean): Run {
  const block = run.blocks[run.at]
  if (run.state !== "waiting" || block.kind !== "approval") return run
  const answered: Block = {
    ...block,
    answer: approved ? "approved" : "declined",
  }
  if (approved) {
    const blocks = run.blocks.with(run.at, answered)
    return enter({ ...run, blocks, refused: undefined }, run.at + 1, auto)
  }
  const blocks: Block[] = [
    ...run.blocks.slice(0, run.at),
    answered,
    { id: `${block.id}-no`, kind: "text", text: block.declined },
  ]
  const refused = run.blocks.slice(run.at)
  return enter({ ...run, blocks, refused }, run.at + 1, auto)
}

const change = (state: AgentState, id: string, update: (run: Run) => Run) => ({
  ...state,
  runs: state.runs.map((run) => (run.id === id ? update(run) : run)),
})

/**
 * A message belongs to the run if the agent can act on it there, even right
 * before a question. Everything else becomes a run of its own.
 */
function deliver(state: AgentState, id: string, message: Message): AgentState {
  const run = state.runs.find((entry) => entry.id === id)!
  const blocks = answerTo(message.text, message.id, run)
  if (!blocks)
    return {
      ...state,
      runs: [newRun(message), ...state.runs],
      selected: state.selected === id ? message.id : state.selected,
    }
  const again = blocks[0].kind === "approval"
  return change(state, id, (run) =>
    enter(
      {
        ...run,
        refused: again ? undefined : run.refused,
        blocks: [
          ...run.blocks.slice(0, run.at),
          { ...message, kind: "user" },
          ...blocks,
          ...run.blocks.slice(run.at),
        ],
      },
      run.at + 1,
      state.auto
    )
  )
}

/** Picks up what waited in line while a run was busy. */
function drain(state: AgentState): AgentState {
  const free = state.runs.find(
    ({ queue, state }) =>
      queue.length > 0 && (state === "done" || state === "waiting")
  )
  if (!free) return state
  const [next, ...queue] = free.queue
  return deliver(
    change(state, free.id, (run) => ({ ...run, queue })),
    free.id,
    next
  )
}

function reducer(state: AgentState, action: AgentAction): AgentState {
  switch (action.type) {
    case "tick":
      return drain({
        ...state,
        runs: state.runs.map((run) => advance(run, action.still, state)),
      })
    case "answer":
      return change(state, action.id, (run) =>
        answer(run, action.approved, state.auto)
      )
    case "stop":
      return change(state, action.id, (run) => ({ ...run, state: "stopped" }))
    case "resume":
      return change(state, action.id, (run) => ({ ...run, state: "working" }))
    case "select":
      return { ...state, selected: action.id }
    case "settings":
      return {
        ...state,
        auto: action.auto ?? state.auto,
        model: action.model ?? state.model,
      }
    case "edit":
      return change(state, action.id, (run) => ({
        ...run,
        work: patch(run.work, action.change),
      }))
    case "unqueue":
      return change(state, action.id, (run) => ({
        ...run,
        queue: run.queue.filter(({ id }) => id !== action.message),
      }))
    case "retry":
      return change(state, action.id, (run) => {
        const at = run.blocks.length - 1
        const last = run.blocks[at]
        if (last.kind !== "text" || !last.alt) return run
        const other = { ...last, text: last.alt, alt: last.text }
        return enter({ ...run, blocks: run.blocks.with(at, other) }, at, false)
      })
    case "send": {
      const message: Message = {
        id: `message-${state.sent}`,
        text: action.text,
        files: action.files,
      }
      const next = { ...state, sent: state.sent + 1 }
      const run = state.runs.find(({ id }) => id === action.id)!
      if (run.state === "done" || run.state === "waiting")
        return deliver(next, run.id, message)
      // A message to a stopped run also tells it to go on.
      return change(next, run.id, (run) => ({
        ...run,
        state: "working",
        queue: [...run.queue, message],
      }))
    }
  }
}

const START: AgentState = {
  runs: [launch, mugs, support, napkins],
  selected: launch.id,
  auto: false,
  model: "careful",
  sent: 1,
}

/** Plays every run that is working. The clock rests when none is. */
export function useAgentRuns(): {
  state: AgentState
  run: Run
  dispatch: Dispatch<AgentAction>
} {
  const still = useReducedMotion()
  const [state, dispatch] = useReducer(reducer, START)
  const working = state.runs.some((run) => run.state === "working")

  useEffect(() => {
    if (!working) return
    const clock = setInterval(() => dispatch({ type: "tick", still }), TICK)
    return () => clearInterval(clock)
  }, [working, still])

  const run = state.runs.find(({ id }) => id === state.selected)!
  return { state, run, dispatch }
}
