"use client"

import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control"
import { Columns2Icon, MoonIcon, SunIcon } from "lucide-react"
import { flushSync } from "react-dom"

import { Hint } from "@/components/hint"
import { setMode, useMode } from "@/lib/mode"
import { reveal } from "@/lib/theme-store"
import { cn } from "@/lib/utils"
import { sliding } from "@/lib/feel"

const VIEWS = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "split", label: "Split", Icon: Columns2Icon },
]

/** Light and Dark change the whole site; Split shows the preview in both. */
export function ViewSwitch({
  split,
  onSplitChange,
}: {
  split: boolean
  onSplitChange: (split: boolean) => void
}) {
  // The server can't know the visitor's mode, so nothing is checked at first.
  const mode = useMode()

  return (
    <SegmentedControl
      aria-label="Preview mode"
      value={split ? "split" : (mode ?? null)}
      onValueChange={(view) =>
        reveal(() =>
          flushSync(() => {
            onSplitChange(view === "split")
            if (view === "light" || view === "dark") setMode(view)
          })
        )
      }
      className="group/slide relative isolate flex shrink-0 rounded-md border p-0.5"
    >
      <SegmentedControlIndicator
        className={cn(
          sliding,
          "-z-1 bg-accent [clip-path:inset(var(--segmented-control-indicator-top)_calc(100%-var(--segmented-control-indicator-left)-var(--segmented-control-indicator-width))_calc(100%-var(--segmented-control-indicator-top)-var(--segmented-control-indicator-height))_var(--segmented-control-indicator-left)_round_var(--radius-sm))]"
        )}
      />
      {VIEWS.map(({ value, label, Icon }) => (
        <Hint key={value} label={label}>
          <SegmentedControlItem
            value={value}
            aria-label={label}
            className="flex h-7.5 press items-center gap-1.5 rounded-sm px-2 text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring motion-reduce:[--press:1] data-checked:text-accent-foreground"
          >
            <Icon aria-hidden className="size-4" />
            <span className="hidden xl:inline">{label}</span>
          </SegmentedControlItem>
        </Hint>
      ))}
    </SegmentedControl>
  )
}
