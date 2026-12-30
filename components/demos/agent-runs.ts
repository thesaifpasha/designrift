/*
 * What a run is made of. The scripts are in agent-sale-run.ts and
 * agent-other-runs.ts, the engine that plays them is in use-agent-runs.ts.
 */

import type { Sale } from "./agent-sale"

export type ResultTab = "page" | "email" | "numbers" | "changes"

/** Something shows up in the result, or a cursor goes to it. */
export type Cue = {
  /** When, in ticks since the block began. */
  tick: number
  part: string
  /** Whose cursor. Without it the part just appears. */
  who?: string
  tab?: ResultTab
  /** Shows a banner draft without choosing it. */
  peek?: Sale["draft"]
}

/** One line of a readable result, with a bar when `share` is there. */
export type Fact = { label: string; value: string; share?: number }

export type Call = {
  name: string
  output: string
  failed?: boolean
}

export type Block = {
  id: string
  cues?: Cue[]
  /** Applies to the result once the block is over. */
  change?: Change
} & (
  | { kind: "user"; text: string; files?: string[] }
  | { kind: "think"; text: string }
  | { kind: "plan"; steps: { title: string; until: string }[] }
  /** `alt` is what "Try again" says. */
  | { kind: "text"; text: string; alt?: string }
  | { kind: "tools"; title: string; calls: Call[]; facts?: Fact[] }
  | {
      kind: "helpers"
      helpers: { name: string; task: string; result: string; ticks: number }[]
    }
  | { kind: "drafts" }
  | { kind: "diff"; file: string; removed: string[]; added: string[] }
  | {
      kind: "approval"
      title: string
      detail: string
      yes: string
      declined: string
      answer?: "approved" | "declined" | "auto"
    }
)

export type Delivery = {
  slot: string
  note: string
  card: string
}

/** What a run builds. `done` means it is out in the world. */
export type Work = { done: boolean } & (
  | ({ kind: "sale" } & Sale)
  | ({ kind: "order" } & Delivery)
  | { kind: "refund" }
  | { kind: "purchase" }
  | { kind: "report"; product?: string }
)
export type WorkOf<Kind extends Work["kind"]> = Extract<Work, { kind: Kind }>
export type Change = { done?: boolean } & Partial<Sale> & Partial<Delivery>

export type RunState = "working" | "waiting" | "done" | "stopped"

export type Message = { id: string; text: string; files: string[] }

export type Run = {
  id: string
  title: string
  /** The product on its card in the list. */
  art: string
  blocks: Block[]
  /** The block being played, and how far into it we are. */
  at: number
  tick: number
  /** Ticks of work so far. */
  spent: number
  state: RunState
  work: Work
  /** Messages that arrived while it was busy. */
  queue: Message[]
  /** Next messages worth offering. */
  ideas: string[]
  /** Who the visitor writes as, when it isn't the shop. */
  guest?: string
  /** What a "no" took out of the script. */
  refused?: Block[]
}

/** How many of the current block's cues have come. */
export function cuesReached({ blocks, at, tick }: Run) {
  return blocks[at]?.cues?.filter((cue) => cue.tick <= tick).length ?? 0
}

export type Plan = {
  steps: { title: string; over: boolean; dropped: boolean }[]
  done: number
  current: number
}

/** Steps of the plan that are over, and the one that is on. */
export function planOf(blocks: Block[], at: number): Plan | null {
  const plan = blocks.find((block) => block.kind === "plan")
  if (!plan) return null
  const steps = plan.steps.map(({ title, until }) => {
    // A question that is asked again brings its blocks back under a longer id.
    const end = blocks.findIndex(
      ({ id }) => id === until || id.endsWith(`-${until}`)
    )
    return { title, over: end !== -1 && end < at, dropped: end === -1 }
  })
  return {
    steps,
    done: steps.filter(({ over }) => over).length,
    current: steps.findIndex(({ over, dropped }) => !over && !dropped),
  }
}
