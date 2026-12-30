"use client"

import { CheckIcon, MinusIcon, PlusIcon, Trash2Icon } from "lucide-react"

import { ProductArt } from "@/components/graphics/products"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTitle } from "@/components/ui/popover"
import { Slider } from "@/components/ui/slider"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { time } from "./format"
import {
  DAY,
  dayName,
  fullName,
  HOUR,
  KIND_IDS,
  KINDS,
  NEW_TITLE,
  span,
  type PlanEvent,
} from "./planner-data"

/** The event whose details are open, or were last. */
export type Opened = {
  id: string
  anchor: HTMLElement
  mode?: string
  /** Just added, so it wants a name first. */
  fresh?: boolean
}

/** Moving an event replaces its element, so look for the current one. */
function face({ id, anchor }: Opened, root: HTMLElement | null) {
  if (anchor.isConnected) return anchor
  return root?.querySelector<HTMLElement>(
    `[data-plan-event="${CSS.escape(id)}"]`
  )
}

/** The popover follows its event, and stays put once that is off screen. */
function follow(opened: Opened, root: HTMLElement | null) {
  let last = opened.anchor.getBoundingClientRect()
  return {
    getBoundingClientRect: () => {
      last = face(opened, root)?.getBoundingClientRect() ?? last
      return last
    },
  }
}

export function EventDetails({
  open,
  opened,
  root,
  event,
  onChange,
  onDelete,
  onClose,
}: {
  open: boolean
  opened: Opened | null
  root: React.RefObject<HTMLElement | null>
  event: PlanEvent | undefined
  onChange: (patch: Partial<PlanEvent>) => void
  onDelete: () => void
  onClose: () => void
}) {
  return (
    <Popover
      open={open && event !== undefined}
      onOpenChange={(open) => !open && onClose()}
    >
      {opened && event && (
        <PopoverContent
          key={opened.id}
          // It is drawn at the end of <body>, outside any data-mode wrapper.
          data-mode={opened.mode}
          anchor={follow(opened, root.current)}
          // Only a new event asks for its name, or phones open the keyboard.
          initialFocus={opened.fresh ? "input" : "content"}
          finalFocus={() => face(opened, root.current)?.closest("button")}
          side="bottom"
          collisionPadding={12}
          className="w-80 max-w-[calc(100vw-1.5rem)] gap-0 overflow-hidden rounded-xl p-0"
        >
          <Details event={event} onChange={onChange} onDelete={onDelete} />
        </PopoverContent>
      )}
    </Popover>
  )
}

function Details({
  event,
  onChange,
  onDelete,
}: {
  event: PlanEvent
  onChange: (patch: Partial<PlanEvent>) => void
  onDelete: () => void
}) {
  const { start, end, allDay, kind, people, milestone } = event
  const step = allDay ? DAY : HOUR / 2
  const move = (by: number) =>
    onChange({ start: new Date(+start + by), end: new Date(+end + by) })

  return (
    <>
      <div className={cn("flex gap-3 p-4", KINDS[kind].fill)}>
        <div className="flex min-w-0 flex-1 flex-col">
          <PopoverTitle className="sr-only">{event.title}</PopoverTitle>
          <input
            aria-label="Name"
            value={event.title}
            onFocus={({ target }) =>
              event.title === NEW_TITLE && target.select()
            }
            onChange={({ target }) => onChange({ title: target.value })}
            className="-mx-1.5 rounded-sm bg-transparent px-1.5 text-lg leading-snug font-semibold tracking-tight outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-current"
          />
          <p className="mt-1 font-medium tabular-nums">
            {!allDay && `${dayName(start)}, `}
            {span(event)}
          </p>
          {event.weekly && <p className="text-xs font-medium">Every week</p>}
        </div>
        {event.product && (
          <span className="shrink-0 self-start rounded-lg bg-primary-3 p-1.5">
            <ProductArt name={event.product} className="size-14" />
          </span>
        )}
      </div>
      <div className="grid gap-3.5 p-4">
        <div className="grid grid-cols-2 gap-2">
          <Stepper
            label={milestone ? "Day" : "Starts"}
            value={allDay ? dayName(start) : time(start)}
            onStep={(by) => move(by * step)}
          />
          {!milestone && (
            <Stepper
              label="Ends"
              value={allDay ? dayName(new Date(+end - 1)) : time(end)}
              least={+end - step <= +start}
              onStep={(by) => onChange({ end: new Date(+end + by * step) })}
            />
          )}
        </div>
        {event.progress !== undefined && (
          <div>
            <div className="mb-2.5 flex justify-between font-medium">
              Done
              <span className="tabular-nums">{event.progress}%</span>
            </div>
            <Slider
              aria-label="Done"
              step={5}
              value={[event.progress]}
              onValueChange={(value) =>
                onChange({ progress: [value].flat()[0] })
              }
              className="[&_[data-slot=slider-thumb]]:bg-background"
            />
          </div>
        )}
        <div role="group" aria-label="People" className="flex justify-between">
          {data.team.map(({ initials }) => {
            const on = people.includes(initials)
            return (
              <button
                key={initials}
                type="button"
                title={fullName(initials)}
                aria-label={fullName(initials)}
                aria-pressed={on}
                onClick={() =>
                  onChange({
                    people: on
                      ? people.filter((other) => other !== initials)
                      : [...people, initials],
                  })
                }
                className={cn(
                  "size-7.5 press rounded-full text-[0.6875rem] font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  on
                    ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                    : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                {initials}
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-1.5">
          {KIND_IDS.map((id) => (
            <button
              key={id}
              type="button"
              title={KINDS[id].label}
              aria-label={KINDS[id].label}
              aria-pressed={id === kind}
              onClick={() => onChange({ kind: id, row: undefined })}
              className="press rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span
                className={cn(
                  "grid size-7.5 place-items-center rounded-[inherit]",
                  KINDS[id].fill
                )}
              >
                {id === kind && <CheckIcon aria-hidden className="size-4" />}
              </span>
            </button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2Icon data-icon="inline-start" />
            Delete
          </Button>
        </div>
      </div>
    </>
  )
}

function Stepper({
  label,
  value,
  least,
  onStep,
}: {
  label: string
  value: string
  least?: boolean
  onStep: (by: 1 | -1) => void
}) {
  return (
    <div role="group" aria-label={label} className="rounded-lg bg-muted p-1">
      <p className="px-1.5 pt-0.5 text-xs text-muted-foreground">{label}</p>
      <div className="flex items-center justify-between">
        <span
          aria-live="polite"
          className="px-1.5 text-xs font-semibold whitespace-nowrap"
        >
          {value}
        </span>
        <span className="flex">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Earlier"
            disabled={least}
            onClick={() => onStep(-1)}
          >
            <MinusIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Later"
            onClick={() => onStep(1)}
          >
            <PlusIcon />
          </Button>
        </span>
      </div>
    </div>
  )
}
