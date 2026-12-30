"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import type { Cue } from "./agent-runs"
import { useReducedMotion } from "./use-reduced-motion"

const COLORS: Record<string, string> = {
  Agent: "bg-invert text-invert-foreground [--tip:var(--invert)]",
  Words: "bg-highlight text-highlight-foreground [--tip:var(--highlight)]",
  Photos: "bg-primary text-primary-foreground [--tip:var(--primary)]",
  Stock: "bg-secondary text-secondary-foreground [--tip:var(--secondary)]",
}

/** Travels to the element with the matching `data-part` on the same stage. */
function Cursor({ cue: { part, who = "Agent" } }: { cue: Cue }) {
  const ref = useRef<HTMLSpanElement>(null)
  const placed = useRef(false)
  const still = useReducedMotion()

  useEffect(() => {
    const cursor = ref.current
    const stage = cursor?.parentElement
    const scroller = stage?.parentElement
    const target = stage?.querySelector(`[data-part="${part}"]`)
    if (!cursor || !stage || !scroller || !target) return
    let shown = false

    // The observer calls once at the start, when the layout is known anyway.
    const observer = new ResizeObserver(() => {
      const ground = stage.getBoundingClientRect()
      const box = target.getBoundingClientRect()
      const top = box.top - ground.top
      const x = Math.min(
        box.left - ground.left + box.width * 0.62,
        ground.width - cursor.offsetWidth - 8
      )
      const y = Math.min(
        top + box.height * 0.55,
        ground.height - cursor.offsetHeight - 4
      )
      // The first time it fades in on the spot. From then on it travels.
      cursor.style.transitionProperty = placed.current ? "" : "opacity"
      cursor.style.translate = `${Math.round(x)}px ${Math.round(y)}px`
      cursor.style.opacity = "1"
      if (shown) return
      shown = true
      placed.current = true
      const view = scroller.clientHeight
      const above = top < scroller.scrollTop
      const below = top + Math.min(box.height, view) > scroller.scrollTop + view
      if (above || below)
        scroller.scrollTo({
          top: Math.max(0, top - (view - Math.min(box.height, view)) / 2),
          behavior: still ? "instant" : "smooth",
        })
    })
    observer.observe(stage)
    observer.observe(target)
    return () => observer.disconnect()
  }, [part, still])

  return (
    <span
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-20 pt-3.5 pl-3 opacity-0 transition-[translate,opacity] duration-250 ease-in-out motion-reduce:transition-none",
        "bg-transparent!",
        COLORS[who]
      )}
    >
      <svg
        viewBox="0 0 20 20"
        className="absolute top-0 left-0 size-5 fill-(--tip) stroke-background"
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <path d="M2 2l5.500 15 3-6.500 6.500-3z" />
      </svg>
      <span
        className={cn(
          "block rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap outline-[1.5px] outline-background",
          COLORS[who]
        )}
      >
        {who}
      </span>
    </span>
  )
}

/** A scrolling surface where the agent and its helpers point at things. */
export function Stage({
  cursors,
  className,
  children,
}: {
  cursors: Cue[]
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className="h-full overflow-y-auto overscroll-contain">
      <div className={cn("relative min-h-full", className)}>
        {children}
        {cursors.map((cue) => (
          <Cursor key={cue.who} cue={cue} />
        ))}
      </div>
    </div>
  )
}

/** Fades a finished part in. Its place was there before. */
export const APPEAR =
  "transition-[opacity,translate] duration-250 ease-out starting:translate-y-3 starting:opacity-0 motion-reduce:starting:translate-y-0"
