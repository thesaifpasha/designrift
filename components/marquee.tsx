"use client"

import { Fragment, useRef } from "react"

import { cn } from "@/lib/utils"

/**
 * An endless row. It eases to a stop under the pointer or keyboard focus so
 * things can be read and pressed, then picks up speed again.
 */
export function Marquee<T>({
  items,
  render,
  seconds,
  repeat = 1,
  reverse,
  className,
}: {
  items: T[]
  /** `copy` marks repetitions: same look, but skipped by Tab. */
  render: (item: T, copy: boolean) => React.ReactNode
  /** Time for all items to pass once. */
  seconds: number
  /** How often the items repeat before the loop, so short rows fill wide screens. */
  repeat?: number
  reverse?: boolean
  className?: string
}) {
  const track = useRef<HTMLDivElement>(null)
  const frame = useRef(0)

  const easeTo = (target: number) => {
    const animation = track.current?.getAnimations()[0]
    if (!animation) return
    cancelAnimationFrame(frame.current)
    const from = animation.playbackRate
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / 400)
      animation.updatePlaybackRate(from + (target - from) * progress)
      if (progress < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  return (
    <div
      className={cn("overflow-hidden", className)}
      onPointerEnter={() => easeTo(0)}
      onPointerLeave={() => easeTo(1)}
      onFocus={() => easeTo(0)}
      onBlur={() => easeTo(1)}
    >
      <div
        ref={track}
        className={cn("flex w-max marquee", reverse && "marquee-reverse")}
        style={
          {
            "--marquee-duration": `${seconds * repeat}s`,
          } as React.CSSProperties
        }
      >
        {/* Two identical halves. The animation moves by one of them. */}
        {Array.from({ length: repeat * 2 }, (_, round) => {
          const copy = round > 0
          return (
            <div
              key={round}
              aria-hidden={copy || undefined}
              className="flex shrink-0 gap-3 pr-3"
              // Keeps focus out of hidden copies when they are clicked.
              onMouseDown={copy ? (event) => event.preventDefault() : undefined}
            >
              {items.map((item, i) => (
                <Fragment key={i}>{render(item, copy)}</Fragment>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
