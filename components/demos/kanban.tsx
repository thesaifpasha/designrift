"use client"

import { CalendarIcon } from "lucide-react"
import { useRef, useState } from "react"

import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from "@/components/reui/kanban"
import { cn } from "@/lib/utils"

import { data, type CardColumn, type CardLabel, type PackingCard } from "./data"
import { shortDate } from "./format"
import { Initials } from "./parts"

const COLUMNS: { id: CardColumn; title: string }[] = [
  { id: "to-pack", title: "To pack" },
  { id: "packing", title: "Packing" },
  { id: "ready", title: "Ready" },
  { id: "shipped", title: "Shipped" },
]

const LABELS: Record<CardLabel, { text: string; tint: string; dot: string }> = {
  fragile: { text: "Fragile", tint: "bg-chart-1/20", dot: "bg-chart-1" },
  gift: { text: "Gift wrap", tint: "bg-chart-2/20", dot: "bg-chart-2" },
  rush: { text: "Rush", tint: "bg-chart-3/20", dot: "bg-chart-3" },
  abroad: { text: "Abroad", tint: "bg-chart-4/20", dot: "bg-chart-4" },
  wholesale: { text: "Wholesale", tint: "bg-chart-5/20", dot: "bg-chart-5" },
}

const byColumn = Object.fromEntries(
  COLUMNS.map(({ id }) => [id, data.cards.filter((card) => card.column === id)])
)
const people = new Map(data.team.map(({ initials, name }) => [initials, name]))
/** Fits inside a column, which is rounded-xl with 0.5rem of padding. */
const CORNER = "rounded-[max(0rem,calc(var(--radius-xl)-0.5rem))]"
const cardId = (card: PackingCard) => card.id

function Card({ card, lifted }: { card: PackingCard; lifted?: boolean }) {
  const label = LABELS[card.label]
  const today = card.due === data.today && card.column !== "shipped"
  return (
    <div
      className={cn(
        CORNER,
        "grid press gap-2.5 border bg-card p-3 text-sm text-card-foreground [--press:0.985]",
        lifted
          ? "border-ring"
          : "hover:border-border-hover active:border-border-hover"
      )}
    >
      <span
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-sm px-1.5 py-0.5 text-xs font-medium",
          label.tint
        )}
      >
        <span aria-hidden className={cn("size-1.5 rounded-full", label.dot)} />
        {label.text}
      </span>
      <span className="leading-snug font-medium text-pretty">{card.title}</span>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <CalendarIcon aria-hidden className="size-3.5" />
        <span className={cn(today && "font-medium text-warning")}>
          {today ? "Today" : shortDate(card.due)}
        </span>
        <span className="mr-auto ml-1.5 tabular-nums">{card.order}</span>
        <Initials size="sm" label={people.get(card.assignee)}>
          {card.assignee}
        </Initials>
      </span>
    </div>
  )
}

export function KanbanDemo() {
  const root = useRef<HTMLDivElement>(null)
  const [columns, setColumns] =
    useState<Record<string, PackingCard[]>>(byColumn)
  const [mode, setMode] = useState<string>()
  const cards = Object.values(columns).flat()

  return (
    <div
      ref={root}
      className="@container h-full w-full overflow-hidden bg-background text-foreground"
    >
      <Kanban
        value={columns}
        onValueChange={setColumns}
        getItemValue={cardId}
        restoreOnCancel
        // The lifted card is drawn at the end of <body>, outside any
        // data-mode wrapper around this board.
        onDragStart={() =>
          setMode(
            root.current?.closest<HTMLElement>("[data-mode]")?.dataset.mode
          )
        }
        className="flex h-full flex-col"
      >
        <div className="flex shrink-0 items-baseline gap-3 px-4 pt-4 @3xl:px-6 @3xl:pt-5">
          <h2 className="text-lg font-semibold tracking-tight">
            Packing board
          </h2>
          <p className="text-sm text-muted-foreground">
            {shortDate(data.today)}, courier at 3 PM
          </p>
        </div>
        <KanbanBoard className="min-h-0 flex-1 snap-x scroll-px-4 auto-rows-[100%] grid-cols-[repeat(4,minmax(15rem,1fr))] gap-3 overflow-x-auto p-4 sm:grid-cols-[repeat(4,minmax(15rem,1fr))] @3xl:px-6 @3xl:pb-6">
          {COLUMNS.map(({ id, title }) => (
            <KanbanColumn
              key={id}
              value={id}
              className="min-h-0 snap-start rounded-xl bg-muted/50"
            >
              <h3 className="flex shrink-0 justify-between px-4 pt-3 pb-2 text-sm font-semibold">
                {title}
                <span className="font-normal text-muted-foreground tabular-nums">
                  {columns[id].length}
                </span>
              </h3>
              <KanbanColumnContent
                value={id}
                className="min-h-0 flex-1 overflow-y-auto p-2 pt-1"
              >
                {columns[id].map((card) => (
                  <KanbanItem
                    key={card.id}
                    value={card.id}
                    className={cn(
                      CORNER,
                      "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    )}
                  >
                    <KanbanItemHandle>
                      <Card card={{ ...card, column: id }} />
                    </KanbanItemHandle>
                  </KanbanItem>
                ))}
              </KanbanColumnContent>
            </KanbanColumn>
          ))}
        </KanbanBoard>
        <KanbanOverlay>
          {({ value }) => {
            const card = cards.find((entry) => entry.id === value)
            return (
              card && (
                <div data-mode={mode} className="bg-transparent">
                  <Card card={card} lifted />
                </div>
              )
            )
          }}
        </KanbanOverlay>
      </Kanban>
    </div>
  )
}
