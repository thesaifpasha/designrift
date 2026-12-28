"use client"

import { useRef } from "react"

import { cn } from "@/lib/utils"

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

  const percentOf = ({
    clientX,
    currentTarget,
  }: React.PointerEvent<HTMLElement>) => {
    const { left, width } =
      currentTarget.parentElement!.parentElement!.getBoundingClientRect()
    return ((clientX - left) / width) * 100
  }
  const release = () => {
    if (grabbed.current) onSettle(grabbed.current.at)
    grabbed.current = undefined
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
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        grabbed.current = { offset: split - percentOf(event), at: split }
      }}
      onPointerMove={(event) => {
        if (!grabbed.current) return
        const { offset } = grabbed.current
        grabbed.current.at = onMove(percentOf(event) + offset)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={({ key }) => {
        const step = { ArrowLeft: -4, ArrowRight: 4 }[key]
        if (step) onSettle(Math.min(97, Math.max(3, split + step)))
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
