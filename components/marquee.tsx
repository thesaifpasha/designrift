"use client"

import { Fragment, startTransition, useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

/**
 * An endless row. It eases to a stop under the pointer or keyboard focus so
 * things can be read and pressed, then picks up speed again.
 */
export function Marquee<T>({
  items,
  render,
  seconds,
  reverse,
  className,
}: {
  items: T[]
  /** `copy` marks the repetition: same look, but skipped by Tab. */
  render: (item: T, copy: boolean) => React.ReactNode
  /** Time for all items to pass once. */
  seconds: number
  reverse?: boolean
  className?: string
}) {
  const track = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const first = useRef<HTMLDivElement>(null)
  const [copies, setCopies] = useState(0)

  // The row needs to repeat once its end comes into view, minutes later on most
  // screens. So the copies wait until half of the way there is done.
  useEffect(() => {
    if (!first.current) return
    let timer = 0
    const observer = new IntersectionObserver(([{ boundingClientRect }]) => {
      if (!boundingClientRect.width) return
      observer.disconnect()
      const screens = window.innerWidth / boundingClientRect.width
      timer = window.setTimeout(
        () => startTransition(() => setCopies(Math.ceil(screens))),
        Math.max(0, 1 - screens) * seconds * 500
      )
    })
    observer.observe(first.current)
    return () => {
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [seconds])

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

  const set = (copy: boolean) =>
    items.map((item, i) => <Fragment key={i}>{render(item, copy)}</Fragment>)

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
        className={cn(
          "relative flex w-max marquee",
          // Its end is at the right edge and moves out of sight. Without motion
          // it starts at the left, or nobody could get to its beginning.
          reverse && "left-full motion-reduce:left-0"
        )}
        style={
          {
            "--marquee-duration": `${seconds}s`,
            "--marquee-from": reverse ? "-100%" : "0%",
            "--marquee-to": reverse ? "0%" : "-100%",
          } as React.CSSProperties
        }
      >
        <div ref={first} className="flex gap-3 pr-3">
          {set(false)}
        </div>
        {copies > 0 && (
          <div
            aria-hidden
            // Beside the first set, so they take no part in the layout.
            className={cn(
              "absolute flex w-max",
              reverse ? "right-full" : "left-full"
            )}
            // Keeps focus out of the copies when they are clicked.
            onMouseDown={(event) => event.preventDefault()}
          >
            {Array.from({ length: copies }, (_, i) => (
              <div key={i} className="flex gap-3 pr-3">
                {set(true)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
