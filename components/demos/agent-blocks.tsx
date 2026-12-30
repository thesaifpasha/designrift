"use client"

import { CheckIcon, CopyIcon, FileTextIcon, RotateCcwIcon } from "lucide-react"
import { memo, useEffect, useState } from "react"

import {
  Attachment,
  AttachmentContent,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"
import { cn } from "@/lib/utils"

import { ApprovalBlock, DraftsBlock } from "./agent-asks"
import type { Block, Plan, RunState } from "./agent-runs"
import type { DraftId } from "./agent-sale"
import {
  DiffBlock,
  HelpersBlock,
  PlanBlock,
  ToolsBlock,
  type Of,
  type Phase,
} from "./agent-steps"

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
    <div className="grid justify-items-end gap-1.5">
      <Bubble align="end" className="max-w-[88%]">
        <BubbleContent className="font-medium">{block.text}</BubbleContent>
      </Bubble>
      {block.files?.map((file) => (
        <Attachment key={file} size="xs">
          <AttachmentMedia className="bg-primary-3 text-primary-12">
            <FileTextIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{file}</AttachmentTitle>
          </AttachmentContent>
        </Attachment>
      ))}
    </div>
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
  const [chosen, setChosen] = useState<boolean | null>(null)
  return (
    <Trace>
      <TraceCollapsible
        open={chosen ?? phase !== "past"}
        onOpenChange={setChosen}
      >
        <TraceCollapsibleTrigger>
          <TraceLine status={phase === "now" ? "running" : undefined}>
            <TraceTitle>
              {phase === "now" ? "Thinking" : "Thought for 3 seconds"}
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

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <Button
      size="xs"
      variant="ghost"
      className="text-muted-foreground"
      onClick={() =>
        navigator.clipboard.writeText(text).then(() => setCopied(true))
      }
    >
      {copied ? (
        <CheckIcon data-icon="inline-start" />
      ) : (
        <CopyIcon data-icon="inline-start" />
      )}
      {copied ? "Copied" : "Copy"}
    </Button>
  )
}

function Answer({
  block,
  phase,
  tick,
  onRetry,
}: {
  block: Of<"text">
  phase: Phase
  tick: number
  onRetry?: () => void
}) {
  return (
    <div>
      <p className="max-w-prose text-sm leading-relaxed text-pretty">
        <Words text={block.text} shown={phase === "past" ? Infinity : tick} />
      </p>
      <div
        className={cn(
          "mt-1 -ml-2 flex transition-opacity duration-200",
          phase !== "past" && "invisible opacity-0"
        )}
      >
        <CopyButton text={block.text} />
        {onRetry && (
          <Button
            size="xs"
            variant="ghost"
            className="text-muted-foreground"
            onClick={onRetry}
          >
            <RotateCcwIcon data-icon="inline-start" />
            Try again
          </Button>
        )}
      </div>
    </div>
  )
}

export const AgentBlock = memo(function AgentBlock({
  block,
  phase,
  tick,
  plan,
  state,
  draft,
  onPick,
  onAnswer,
  onRetry,
}: {
  block: Block
  phase: Phase
  tick: number
  /** Only for the plan. */
  plan?: Plan
  state?: RunState
  /** Only for the banner drafts. */
  draft?: DraftId
  onPick: (draft: DraftId) => void
  onAnswer: (approved: boolean) => void
  /** Only for the last answer. */
  onRetry?: () => void
}) {
  switch (block.kind) {
    case "user":
      return <Request block={block} />
    case "think":
      return <Thinking block={block} phase={phase} tick={tick} />
    case "plan":
      return plan && state && <PlanBlock plan={plan} state={state} />
    case "tools":
      return <ToolsBlock block={block} phase={phase} tick={tick} />
    case "helpers":
      return <HelpersBlock block={block} phase={phase} tick={tick} />
    case "drafts":
      return draft && <DraftsBlock draft={draft} onPick={onPick} />
    case "diff":
      return <DiffBlock block={block} />
    case "approval":
      return <ApprovalBlock block={block} onAnswer={onAnswer} />
    case "text":
      return (
        <Answer block={block} phase={phase} tick={tick} onRetry={onRetry} />
      )
  }
})
