"use client"

import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider"

import { clockTime, fromMinutes, type Hours, toMinutes } from "./settings-data"

const LAST_MINUTE = 23 * 60 + 45
const ENDS = ["opens at", "closes at"]
const spoken = (minutes: number) => clockTime(fromMinutes(minutes))

/** A day from midnight to midnight. Both ends of the open part can be dragged. */
export function HoursBar({
  day,
  hours: { from, to },
  onChange,
}: {
  day: string
  hours: Hours
  onChange: (hours: Hours) => void
}) {
  const start = toMinutes(from)
  return (
    <Slider
      aria-label={`Hours on ${day}`}
      min={0}
      max={LAST_MINUTE}
      step={15}
      thumbAlignment="edge"
      format={spoken}
      value={[start, Math.max(start, toMinutes(to))]}
      onValueChange={(value) => {
        const [opens, closes] = [value].flat()
        onChange({
          open: true,
          from: fromMinutes(opens),
          to: fromMinutes(closes),
        })
      }}
    >
      <SliderControl className="relative flex w-full touch-none items-center select-none">
        <SliderTrack className="relative h-7 w-full overflow-hidden rounded-md bg-muted">
          <SliderIndicator className="h-full bg-primary" />
        </SliderTrack>
        {ENDS.map((end, index) => (
          <SliderThumb
            key={end}
            index={index}
            aria-label={`${day}, ${end}`}
            className="block h-7 w-2.5 cursor-ew-resize rounded-sm border border-primary bg-background transition-colors outline-none hover:bg-primary-3 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          />
        ))}
      </SliderControl>
    </Slider>
  )
}
