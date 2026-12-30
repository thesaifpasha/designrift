"use client"

import { useLayoutEffect, useRef } from "react"

import type { Projector } from "@/components/graphics/film/projector"
import type { Reel } from "@/components/graphics/film/reel"

const clock = (time: number) => `0:${String(Math.floor(time)).padStart(2, "0")}`

/** Seconds that a key moves the film. */
const KEYS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowDown: -1,
  ArrowRight: 1,
  ArrowUp: 1,
}

/** The scenes in a row. The played part is a second copy, uncovered from the left. */
export function Timeline({
  projector,
  scenes,
  disabled,
  onToggle,
}: {
  projector: Projector
  scenes: Reel["scenes"]
  disabled: boolean
  /** Plays or pauses, for the space bar. */
  onToggle: () => void
}) {
  const played = useRef<HTMLDivElement>(null)
  const range = useRef<HTMLInputElement>(null)
  const text = useRef<HTMLSpanElement>(null)

  const { length } = projector

  // Sixty times a second, so past React. As a layout effect, it ends together
  // with the elements it writes to.
  useLayoutEffect(
    () =>
      projector.listen(() => {
        const { time, length } = projector
        const rest = 100 - (time / length) * 100
        played.current!.style.clipPath = `inset(0 ${rest}% 0 0)`
        range.current!.value = String(time)
        const now = clock(time)
        if (text.current!.textContent === now) return
        text.current!.textContent = now
        range.current!.ariaValueText = `${Math.floor(time)} seconds`
      }),
    [projector]
  )

  return (
    <>
      <span className="text-sm tabular-nums">
        <span ref={text}>{clock(0)}</span>
        <span className="text-muted-foreground"> / {clock(length)}</span>
      </span>
      <div className="relative h-9 min-w-0 flex-1 rounded-md has-focus-visible:ring-3 has-focus-visible:ring-ring">
        <Scenes scenes={scenes} className="bg-primary-3 text-primary-12" />
        <div
          ref={played}
          aria-hidden
          style={{ clipPath: "inset(0 100% 0 0)" }}
          className="absolute inset-0"
        >
          <Scenes
            scenes={scenes}
            className="bg-primary text-primary-foreground"
          />
        </div>
        <input
          ref={range}
          type="range"
          data-uses-space
          aria-label="Position in the video"
          min={0}
          max={length}
          step={0.05}
          defaultValue={0}
          disabled={disabled}
          onInput={(event) => projector.seek(Number(event.currentTarget.value))}
          onKeyDown={(event) => {
            const step = KEYS[event.key]
            if (!step && event.key !== " ") return
            event.preventDefault()
            if (step) projector.seek(projector.time + step)
            else onToggle()
          }}
          className="absolute inset-0 size-full cursor-ew-resize opacity-0 disabled:cursor-default"
        />
      </div>
    </>
  )
}

function Scenes({
  scenes,
  className,
}: {
  scenes: Reel["scenes"]
  className: string
}) {
  return (
    <div className="flex h-full gap-0.5">
      {scenes.map(({ name, length }) => (
        <span
          key={name}
          style={{ flexGrow: length }}
          className={`flex min-w-0 basis-0 items-center truncate rounded-sm px-2.5 text-xs font-medium ${className}`}
        >
          {name}
        </span>
      ))}
    </div>
  )
}
