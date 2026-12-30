import { FlagIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import { KINDS, type PlanEvent } from "./planner-data"

/** Up to two people on an event, as solid discs that read on every color. */
export function Faces({
  people,
  className,
}: {
  people: string[]
  className?: string
}) {
  return (
    <span aria-hidden className={cn("flex shrink-0 -space-x-1", className)}>
      {people.slice(0, 2).map((initials) => (
        <span
          key={initials}
          className="grid size-5 place-items-center rounded-full bg-background text-[0.5625rem] font-semibold text-foreground"
        >
          {initials}
        </span>
      ))}
    </span>
  )
}

/**
 * The solid face of an event. It covers the tinted button of the timeline or
 * the calendar, which keeps the dragging, the keyboard and the label.
 */
export function EventFace({
  event,
  className,
  children,
}: {
  event: PlanEvent
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      data-plan-event={event.id}
      className={cn(
        "absolute inset-0 flex overflow-hidden rounded-[inherit] text-xs font-medium transition-colors in-[button:focus-visible]:inset-ring-2 in-[button:focus-visible]:inset-ring-current",
        event.milestone
          ? "bg-foreground text-background"
          : KINDS[event.kind].fill,
        className
      )}
    >
      {event.milestone && (
        <FlagIcon aria-hidden className="mr-1 size-3 shrink-0 fill-current" />
      )}
      {children}
    </span>
  )
}
