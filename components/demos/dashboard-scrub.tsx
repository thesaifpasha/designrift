import { cn } from "@/lib/utils"

/**
 * A chart you can read by pointing at it, or with the arrow keys. It reports
 * which part is meant and leaves drawing to its children.
 */
export function Scrub({
  label,
  count,
  columns = count,
  points,
  active,
  onActiveChange,
  text,
  className,
  children,
}: {
  label: string
  count: number
  /** Fewer than `count` makes a grid with several rows. */
  columns?: number
  /** The values sit on lines from edge to edge, not in columns. */
  points?: boolean
  active: number | null
  onActiveChange: (index: number | null) => void
  /** What a screen reader says about a part. */
  text: (index: number) => string
  className?: string
  children: React.ReactNode
}) {
  const last = count - 1
  const now = active ?? last

  const point = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const rows = count / columns
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    const clamp = (value: number, max: number) =>
      Math.min(max, Math.max(0, value))
    const column = points
      ? Math.round(x * (columns - 1))
      : Math.floor(x * columns)
    onActiveChange(
      clamp(Math.floor(y * rows), rows - 1) * columns +
        clamp(column, columns - 1)
    )
  }

  const steps: Record<string, number> = {
    ArrowLeft: now - 1,
    ArrowRight: now + 1,
    ArrowUp: columns < count ? now - columns : now + 1,
    ArrowDown: columns < count ? now + columns : now - 1,
    Home: 0,
    End: last,
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={now}
      aria-valuetext={text(now)}
      onPointerMove={point}
      onPointerDown={point}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") onActiveChange(null)
      }}
      onBlur={() => onActiveChange(null)}
      onKeyDown={(event) => {
        if (event.key === "Escape") onActiveChange(null)
        const next = steps[event.key]
        if (next === undefined) return
        event.preventDefault()
        if (next >= 0 && next <= last) onActiveChange(next)
      }}
      className={cn(
        "cursor-crosshair touch-pan-y outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      {children}
    </div>
  )
}
