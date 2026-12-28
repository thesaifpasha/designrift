"use client"

import { Radio, RadioGroup } from "@ui-sdk/react/radio"
import { useId } from "react"

import { PickerPanel } from "@/components/color-picker-panel"
import { Hint } from "@/components/hint"
import { ColorPicker } from "@/components/reui/color-picker"
import { cn } from "@/lib/utils"
import { chosenFrame, pressable } from "@/lib/feel"

import { useEditor } from "./editor-provider"
import { LockButton, Section } from "./section"

export function ColorSection() {
  return (
    <Section
      title="Color"
      action={<LockButton name="color" label="this color" />}
    >
      <div className="space-y-4">
        <BrandColorPicker />
        <SuggestedColors />
      </div>
    </Section>
  )
}

/** The brand color, always open: area, hue, eyedropper and a field. */
export function BrandColorPicker() {
  const { spec, drag, change } = useEditor()
  return (
    <ColorPicker
      aria-label="Color"
      value={spec.color}
      onValueChange={(color) => color && drag({ color })}
      onValueCommit={(color) => color && change({ color })}
    >
      <PickerPanel />
    </ColorPicker>
  )
}

/** Named colors that are a safe start, one click each. */
export function SuggestedColors() {
  const { spec, primaries, change } = useEditor()
  const id = useId()
  return (
    <div>
      <h3 id={id} className="mb-2 text-xs text-muted-foreground">
        Suggested
      </h3>
      <RadioGroup
        aria-labelledby={id}
        value={
          primaries.find(({ color }) => color === spec.color)?.color ?? null
        }
        onValueChange={(color) => color && change({ color })}
        className="grid grid-cols-8 gap-1.5"
      >
        {primaries.map(({ name, color }) => (
          <Hint key={name} label={name}>
            <Radio
              value={color}
              aria-label={name}
              className={cn(
                pressable,
                "group rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring"
              )}
            >
              <span
                className={cn(
                  chosenFrame,
                  "block after:-inset-[3px] after:rounded-[calc(var(--radius-sm)*1.4)] after:border-foreground"
                )}
              >
                <span
                  style={{ backgroundColor: color }}
                  className="block h-7 rounded-sm border border-foreground/10 transition-[border-color] duration-150 group-hover:border-foreground/50"
                />
              </span>
            </Radio>
          </Hint>
        ))}
      </RadioGroup>
    </div>
  )
}
