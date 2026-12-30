"use client"

import { useRef } from "react"

import { cn } from "@/lib/utils"

const KEYS: Record<string, number> = {
  ArrowLeft: -4,
  ArrowDown: -4,
  PageDown: -16,
  Home: -100,
  ArrowRight: 4,
  ArrowUp: 4,
  PageUp: 16,
  End: 100,
}

/**
 * The grip that drags a cut. The cut itself is a gap, so there is no line to
 * draw. Lives in an element with the class `cut-track`, see app/globals.css.
 */
export function CutHandle({
  shown,
  split,
  onMove,
  onSettle,
}: {
  shown: boolean
  split: number
  /** Runs while dragging and returns where the cut really went. */
  onMove: (percent: number) => number
  onSettle: (percent: number) => void
}) {
  const grabbed = useRef<{ offset: number; at: number }>(undefined)

  const release = ({ currentTarget }: React.PointerEvent) => {
    if (!grabbed.current) return
    onSettle(grabbed.current.at)
    grabbed.current = undefined
    delete frameOf(currentTarget).dataset.dragging
  }

  return (
    <div
      role="slider"
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      aria-label="Share shown in light mode"
      aria-valuemin={3}
      aria-valuemax={97}
      aria-valuenow={Math.round(split)}
      onPointerDown={({ currentTarget, pointerId, clientX }) => {
        currentTarget.setPointerCapture(pointerId)
        // It may still be on its way, so it stops right where it is.
        const { left, width } = currentTarget.getBoundingClientRect()
        const at = percentOf(currentTarget, left + width / 2)
        frameOf(currentTarget).dataset.dragging = ""
        grabbed.current = {
          offset: at - percentOf(currentTarget, clientX),
          at: onMove(at),
        }
      }}
      onPointerMove={({ currentTarget, clientX }) => {
        if (!grabbed.current) return
        const { offset } = grabbed.current
        grabbed.current.at = onMove(percentOf(currentTarget, clientX) + offset)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(event) => {
        const step = KEYS[event.key]
        if (!step) return
        event.preventDefault()
        onSettle(Math.min(97, Math.max(3, split + step)))
      }}
      className={cn(
        "group/handle absolute top-1/2 left-0 h-[calc(100cqh/cos(40deg))] w-12 -translate-1/2 -rotate-40 cursor-ew-resize touch-pan-y transition-opacity duration-200 outline-none",
        shown
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      )}
    >
      <span className="absolute top-1/2 left-1/2 h-12 w-2 -translate-1/2 rounded-full bg-primary ring-2 ring-background transition-[scale] duration-200 ease-out group-hover/handle:scale-y-125 group-focus-visible/handle:ring-4 group-focus-visible/handle:ring-ring group-active/handle:scale-90" />
    </div>
  )
}

const frameOf = (handle: Element) => handle.closest<HTMLElement>(".cut-frame")!

/** How far across the frame a point is. */
function percentOf(handle: Element, x: number) {
  const { left, width } = frameOf(handle).getBoundingClientRect()
  return ((x - left) / width) * 100
}
