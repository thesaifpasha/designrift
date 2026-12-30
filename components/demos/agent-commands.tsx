"use client"

import {
  ChartColumnIcon,
  CheckIcon,
  PackagePlusIcon,
  PlayIcon,
  SearchIcon,
  SquareIcon,
  TagIcon,
  TypeIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

import type { Run } from "./agent-runs"
import type { AgentAction } from "./use-agent-runs"

export type Command = {
  name: string
  text: string
  Icon: LucideIcon
  /** Goes into the field, ready to be changed and sent. */
  draft?: string
  action?: AgentAction
}

/** Only what works right now. */
export function commandsFor({ id, state, work }: Run): Command[] {
  const list: Command[] = []
  if (state === "waiting")
    list.push({
      name: "approve",
      text: "Say yes to the open question",
      Icon: CheckIcon,
      action: { type: "answer", id, approved: true },
    })
  if (state === "working")
    list.push({
      name: "stop",
      text: "Stop where it is",
      Icon: SquareIcon,
      action: { type: "stop", id },
    })
  if (state === "stopped")
    list.push({
      name: "continue",
      text: "Go on with the work",
      Icon: PlayIcon,
      action: { type: "resume", id },
    })
  if (work.kind === "sale")
    list.push(
      {
        name: "discount",
        text: "Change the percent off",
        Icon: TagIcon,
        draft: "Make it 25% off",
      },
      {
        name: "headline",
        text: "Write the banner yourself",
        Icon: TypeIcon,
        draft: "Change the headline to ",
      }
    )
  list.push(
    {
      name: "report",
      text: "Best sellers of the month",
      Icon: ChartColumnIcon,
      draft: "Show me the best sellers of the last 30 days",
    },
    {
      name: "orders",
      text: "Orders for one product",
      Icon: SearchIcon,
      draft: "Find the latest orders for bowls",
    },
    {
      name: "restock",
      text: "Buy more of something",
      Icon: PackagePlusIcon,
      draft: "Check if we need more candles",
    }
  )
  return list
}

/** The field keeps the focus. Arrow keys move through this list. */
export function CommandMenu({
  id,
  commands,
  active,
  onActive,
  onPick,
}: {
  id: string
  commands: Command[]
  active: number
  onActive: (index: number) => void
  onPick: (command: Command) => void
}) {
  return (
    <ul
      id={id}
      role="listbox"
      aria-label="Commands"
      className="absolute inset-x-0 bottom-full z-30 mb-2 max-h-72 overflow-y-auto rounded-xl border bg-popover p-1 text-sm text-popover-foreground transition-[opacity,translate] duration-150 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
    >
      {commands.length === 0 && (
        <li className="px-3 py-2.5 text-muted-foreground">No such command</li>
      )}
      {commands.map(({ name, text, Icon }, index) => (
        <li
          key={name}
          id={`${id}-${index}`}
          role="option"
          aria-selected={index === active}
          onPointerMove={() => onActive(index)}
          // The field would lose the focus otherwise.
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => onPick(commands[index])}
          className={cn(
            "flex h-10 cursor-pointer items-center gap-3 rounded-lg px-2",
            index === active && "bg-accent text-accent-foreground"
          )}
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-primary-3 text-primary-12">
            <Icon aria-hidden className="size-4" />
          </span>
          <span className="font-semibold">/{name}</span>
          <span className="truncate text-xs opacity-75">{text}</span>
        </li>
      ))}
    </ul>
  )
}
