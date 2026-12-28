import { cn } from "@/lib/utils"

import type { Sample } from "./types"

/** A tiny page with a card and a button on it, in the colors of a sample. */
export function ThemeSample({
  sample,
  compact,
  className,
}: {
  sample: Sample
  /** Leaves the text out, for samples too small to hold it. */
  compact?: boolean
  className?: string
}) {
  return (
    <span
      aria-hidden
      style={sample}
      className={cn(
        "flex flex-col gap-1.5 overflow-hidden rounded-md border border-(--sample-line) bg-(--sample-page) px-2 pt-2",
        className
      )}
    >
      {!compact && (
        <span className="h-0.75 w-1/2 shrink-0 bg-(--sample-text)" />
      )}
      <span className="flex flex-1 flex-col justify-between rounded-t-sm border border-b-0 border-(--sample-line) bg-(--sample-card) p-1.5">
        {!compact && (
          <span className="h-0.75 w-3/4 bg-(--sample-text) opacity-40" />
        )}
        <span className="h-2.5 rounded-[2px] bg-(--sample-button)" />
      </span>
    </span>
  )
}
