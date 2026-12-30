"use client"

import { LocateFixedIcon } from "lucide-react"
import { memo } from "react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { SaleEmail } from "./agent-email"
import { SaleChanges, SaleNumbers } from "./agent-numbers"
import { OrderResult } from "./agent-order"
import { SalePage } from "./agent-page"
import { PurchaseResult, RefundResult } from "./agent-refund"
import { ReportResult } from "./agent-report"
import type {
  Block,
  Change,
  Cue,
  ResultTab,
  RunState,
  Work,
  WorkOf,
} from "./agent-runs"

const TABS: { value: ResultTab; label: string }[] = [
  { value: "page", label: "Page" },
  { value: "email", label: "Email" },
  { value: "numbers", label: "Numbers" },
  { value: "changes", label: "Changes" },
]

type ResultProps = {
  work: Work
  blocks: Block[]
  at: number
  /** How many cues of the current block have come. */
  reached: number
  state: RunState
  /** The tab the visitor chose. Without one, it follows the agent. */
  tab: ResultTab | null
  onTabChange: (tab: ResultTab | null) => void
  onEdit: (change: Change) => void
}

/** What is finished, and where everybody is right now. */
function readCues(blocks: Block[], at: number, reached: number) {
  const before = blocks.slice(0, at).flatMap(({ cues }) => cues ?? [])
  const now = blocks[at]?.cues?.slice(0, reached) ?? []
  const all = [...before, ...now]
  const cursors = new Map<string, Cue>()
  const agent = all.findLast(({ who }) => who === "Agent")
  if (agent && now.length === 0) cursors.set("Agent", agent)
  for (const cue of now) if (cue.who) cursors.set(cue.who, cue)
  return {
    seen: new Set(all.map(({ part }) => part)),
    tab: all.findLast(({ tab }) => tab)?.tab ?? "page",
    peek: now.at(-1)?.peek,
    cursors: [...cursors.values()],
  }
}

function SaleResult({
  sale,
  blocks,
  at,
  reached,
  state,
  tab,
  onTabChange,
  onEdit,
}: Omit<ResultProps, "work"> & { sale: WorkOf<"sale"> }) {
  const cues = readCues(blocks, at, reached)
  const working = state === "working"
  // Each cursor stays on the surface its part belongs to.
  const cursors = working ? cues.cursors : []
  return (
    <Tabs
      value={tab ?? cues.tab}
      onValueChange={(value) => onTabChange(value as ResultTab)}
      className="h-full gap-3"
    >
      <div className="flex shrink-0 items-center gap-2">
        <TabsList className="h-10! min-w-0 flex-1 rounded-xl bg-primary-3 p-1">
          {TABS.map(({ value, label }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="press rounded-lg px-1 text-primary-12 shadow-none! hover:bg-primary-5 hover:text-primary-12 data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:hover:bg-primary-hover dark:text-primary-12 dark:hover:text-primary-12 dark:data-[selected]:border-transparent dark:data-[selected]:bg-primary dark:data-[selected]:text-primary-foreground"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tab && working && (
          <Button
            className="h-10 rounded-xl bg-invert px-3 text-invert-foreground hover:bg-invert/90 active:bg-invert/80"
            onClick={() => onTabChange(null)}
          >
            <LocateFixedIcon />
            <span className="@max-md/result:sr-only">Follow</span>
          </Button>
        )}
      </div>
      <TabsContent value="page" className="min-h-0">
        <SalePage
          sale={sale}
          seen={cues.seen}
          peek={working ? cues.peek : undefined}
          cursors={cursors}
        />
      </TabsContent>
      <TabsContent value="email" className="min-h-0">
        <SaleEmail
          sale={sale}
          seen={cues.seen}
          cursors={cursors}
          onEdit={onEdit}
        />
      </TabsContent>
      <TabsContent value="numbers" className="min-h-0">
        <SaleNumbers sale={sale} cursors={cursors} onEdit={onEdit} />
      </TabsContent>
      <TabsContent value="changes" className="min-h-0">
        <SaleChanges
          sale={sale}
          seen={cues.seen}
          cursors={cursors}
          onEdit={onEdit}
        />
      </TabsContent>
    </Tabs>
  )
}

function OtherResult({
  work,
  blocks,
  at,
}: Pick<ResultProps, "work" | "blocks" | "at">) {
  switch (work.kind) {
    case "order":
      return <OrderResult work={work} />
    case "refund":
      return <RefundResult work={work} />
    case "purchase":
      return <PurchaseResult work={work} />
    case "report":
      return (
        <ReportResult
          work={work}
          ready={blocks.slice(0, at).some(({ id }) => id === "sales")}
        />
      )
  }
}

/** What the run is building. It takes shape while the agent works. */
export const AgentResult = memo(function AgentResult({
  work,
  ...rest
}: ResultProps) {
  if (work.kind === "sale") return <SaleResult sale={work} {...rest} />
  return (
    <div className="h-full overflow-y-auto overscroll-contain">
      <OtherResult work={work} blocks={rest.blocks} at={rest.at} />
    </div>
  )
})
