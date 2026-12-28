"use client"

import { RadioGroup } from "@ui-sdk/react/radio"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider"

import { cn } from "@/lib/utils"

import { useEditor } from "./editor-provider"
import { Option, picture } from "./option"
import { LockButton, Section } from "./section"

const SHAPES = [
  { label: "Square", radius: 0 },
  { label: "Slight", radius: 0.25 },
  { label: "Medium", radius: 0.5 },
  { label: "Round", radius: 1 },
  { label: "Full", radius: 1.5 },
]

export function CornersSection() {
  const { spec, drag, change } = useEditor()
  return (
    <Section
      title="Corners"
      action={
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground tabular-nums">
            {rem(spec.radius)}
          </span>
          <LockButton name="radius" label="these corners" />
        </div>
      }
    >
      <RadioGroup
        aria-label="Corners"
        value={String(spec.radius)}
        onValueChange={(radius) => radius && change({ radius: Number(radius) })}
        className="mb-3 grid grid-cols-5 gap-2"
      >
        {SHAPES.map(({ label, radius }) => (
          <Option key={label} value={String(radius)} label={label}>
            <CornerShape radius={radius} />
          </Option>
        ))}
      </RadioGroup>
      <Slider
        min={0}
        max={1.5}
        step={0.025}
        largeStep={0.25}
        thumbAlignment="edge"
        format={rem}
        value={spec.radius}
        onValueChange={(radius) => drag({ radius })}
        onValueCommit={(radius) => change({ radius })}
      >
        <SliderControl className="relative flex h-6 touch-none items-center select-none">
          <SliderTrack className="relative h-1.5 w-full rounded-full bg-muted">
            <SliderIndicator className="h-full rounded-full bg-primary" />
            {/* shadcn's Slider can't name its thumb, and this one needs a name. */}
            <SliderThumb
              aria-label="Corner radius"
              className="size-4 rounded-full border-2 border-primary bg-card ring-ring/50 transition-[scale,box-shadow] duration-150 ease-out hover:ring-4 has-focus-visible:ring-4 data-dragging:scale-120 motion-reduce:data-dragging:scale-100"
            />
          </SliderTrack>
        </SliderControl>
      </Slider>
      {/* Room for two lines, so nothing below jumps while dragging. */}
      <p className="mt-2 min-h-8 text-xs text-pretty text-muted-foreground">
        {effect(spec.radius)}
      </p>
    </Section>
  )
}

/** The top left corner of something, close up and at its real size. */
function CornerShape({ radius }: { radius: number }) {
  return (
    <span
      aria-hidden
      className={cn(picture, "relative h-11 overflow-hidden bg-background")}
    >
      <span
        style={{ borderTopLeftRadius: rem(radius) }}
        className="absolute top-2.5 left-2.5 size-full border-2 border-foreground bg-card"
      />
    </span>
  )
}

function effect(radius: number): string {
  if (radius === 0) return "Everything is square."
  if (radius <= 1) return "Buttons, fields and cards round together."
  return "Buttons and fields turn into pills. Cards and panels stop earlier."
}

function rem(radius: number): string {
  return `${radius}rem`
}
