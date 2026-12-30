"use client"

import { MoonIcon } from "lucide-react"
import { useId, useRef } from "react"

import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { clockTime, fromMinutes, type Notifications } from "./settings-data"
import { Panel } from "./settings-parts"

type Quiet = Notifications["quiet"]

const DAY = 24 * 60
const STEP = 30
const RADIUS = 80
const wrap = (minutes: number) => (minutes + DAY) % DAY

/** Midnight is at the top. */
function point(minutes: number, radius = RADIUS) {
  const angle = (minutes / DAY) * 2 * Math.PI
  /* Rounded, so the server and the browser write the same number. */
  return {
    x: Math.round((100 + radius * Math.sin(angle)) * 100) / 100,
    y: Math.round((100 - radius * Math.cos(angle)) * 100) / 100,
  }
}

/** One end of the night. Drag it around the clock or use the arrow keys. */
function Handle({
  label,
  minutes,
  disabled,
  onChange,
}: {
  label: string
  minutes: number
  disabled: boolean
  onChange: (minutes: number) => void
}) {
  const ref = useRef<SVGGElement>(null)
  const { x, y } = point(minutes)

  function follow(event: React.PointerEvent) {
    const box = ref.current?.ownerSVGElement?.getBoundingClientRect()
    if (!box) return
    const angle = Math.atan2(
      event.clientX - box.left - box.width / 2,
      box.top + box.height / 2 - event.clientY
    )
    const next = Math.round(((angle / (2 * Math.PI)) * DAY) / STEP) * STEP
    if (wrap(next) !== minutes) onChange(wrap(next))
  }

  return (
    <g
      ref={ref}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={DAY - STEP}
      aria-valuenow={minutes}
      aria-valuetext={clockTime(fromMinutes(minutes))}
      aria-disabled={disabled}
      onPointerDown={(event) => {
        if (disabled) return
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          follow(event)
      }}
      onKeyDown={(event) => {
        if (disabled) return
        const up = event.key === "ArrowUp" || event.key === "ArrowRight"
        const down = event.key === "ArrowDown" || event.key === "ArrowLeft"
        if (!up && !down) return
        event.preventDefault()
        onChange(wrap(minutes + (up ? STEP : -STEP)))
      }}
      className={cn(
        "group/handle touch-none outline-none",
        !disabled && "cursor-grab active:cursor-grabbing"
      )}
    >
      <circle
        cx={x}
        cy={y}
        r="19"
        className="fill-transparent stroke-2 group-focus-visible/handle:stroke-invert-foreground"
      />
      <circle
        cx={x}
        cy={y}
        r="14"
        className="fill-invert-foreground transition-opacity group-hover/handle:opacity-85"
      />
      <circle cx={x} cy={y} r="4" className="fill-invert" />
    </g>
  )
}

export function QuietPanel({
  quiet,
  onChange,
}: {
  quiet: Quiet
  onChange: (quiet: Quiet) => void
}) {
  const id = useId()
  const { on, from, to } = quiet
  const length = wrap(to - from)
  return (
    <Panel
      spot="quiet"
      className="flex flex-col border-invert bg-invert text-invert-foreground"
    >
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-semibold">
          Quiet hours
        </label>
        <Switch
          id={id}
          checked={on}
          onCheckedChange={(next) => onChange({ ...quiet, on: next })}
          className="data-checked:bg-highlight data-unchecked:bg-invert-foreground/30 dark:data-unchecked:bg-invert-foreground/30"
        />
      </div>
      <div className="relative m-auto w-full max-w-60 py-2">
        <svg
          viewBox="0 0 200 200"
          className={cn(
            "w-full overflow-visible transition-opacity select-none",
            !on && "opacity-40"
          )}
        >
          <circle
            cx="100"
            cy="100"
            r={RADIUS}
            fill="none"
            strokeWidth="26"
            className="stroke-invert-foreground/15"
          />
          <circle
            cx="100"
            cy="100"
            r={RADIUS}
            fill="none"
            pathLength={DAY}
            strokeWidth="26"
            strokeDasharray={`${length} ${DAY}`}
            transform={`rotate(${(from / DAY) * 360 - 90} 100 100)`}
            className="stroke-highlight"
          />
          {[0, 6, 12, 18].map((hour) => {
            const { x, y } = point(hour * 60, 56)
            return (
              <text
                key={hour}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-current text-[0.625rem] font-medium"
              >
                {hour % 12 || 12}
              </text>
            )
          })}
          <Handle
            label="Quiet from"
            minutes={from}
            disabled={!on}
            onChange={(next) => onChange({ ...quiet, from: next })}
          />
          <Handle
            label="Quiet until"
            minutes={to}
            disabled={!on}
            onChange={(next) => onChange({ ...quiet, to: next })}
          />
        </svg>
        <p className="pointer-events-none absolute inset-0 grid place-content-center justify-items-center">
          {on ? (
            <>
              <span className="headline text-5xl leading-none tabular-nums">
                {length / 60}
              </span>
              <span className="text-xs font-medium">hours</span>
            </>
          ) : (
            <MoonIcon className="size-10" />
          )}
        </p>
      </div>
      <p className="text-center font-medium">
        {on
          ? `${clockTime(fromMinutes(from))} to ${clockTime(fromMinutes(to))}`
          : "Messages arrive day and night"}
      </p>
    </Panel>
  )
}
