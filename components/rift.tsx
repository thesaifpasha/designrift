"use client"

import { useRef, useState } from "react"

import { CutHandle } from "@/components/cut-handle"
import { cn } from "@/lib/utils"

/**
 * One picture in light and dark at once, divided by the cut of the
 * logo, which can be dragged. Give it a height: the run of the cut depends on it.
 */
export function Rift({
  children,
  label,
  className,
}: {
  children: React.ReactNode
  /** Describes the picture to people who can't see it. */
  label: string
  className?: string
}) {
  const [split, setSplit] = useState(50)
  const frame = useRef<HTMLDivElement>(null)
  const cut = { "--cut": `${split}%` } as React.CSSProperties

  return (
    <div ref={frame} className={cn("cut-frame", className)}>
      {(["light", "dark"] as const).map((mode) => (
        <div
          key={mode}
          role={mode === "light" ? "img" : undefined}
          aria-label={mode === "light" ? label : undefined}
          aria-hidden={mode === "dark"}
          data-mode={mode}
          style={cut}
          className={cn(
            "cut-side",
            mode === "light" ? "cut-left" : "cut-right"
          )}
        >
          {children}
        </div>
      ))}
      <div
        style={cut}
        className="cut-track pointer-events-none absolute inset-0 z-10"
      >
        <CutHandle
          shown
          split={split}
          onSettle={setSplit}
          onMove={(percent) => {
            const at = Math.min(97, Math.max(3, percent))
            for (const part of frame.current!
              .children as Iterable<HTMLElement>) {
              part.style.setProperty("--cut", `${at}%`)
            }
            return at
          }}
        />
      </div>
    </div>
  )
}
