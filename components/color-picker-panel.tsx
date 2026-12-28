"use client"

import { useId, useState } from "react"

import {
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerPanel,
  ColorPickerSlider,
  ColorPickerSwatch,
  parseColor,
  useColorPicker,
} from "@/components/reui/color-picker"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { cn } from "@/lib/utils"
import { heldThumb } from "@/lib/feel"

/** Area, hue, eyedropper and a field: the same wherever a color is picked. */
export function PickerPanel() {
  return (
    <ColorPickerPanel>
      <ColorPickerArea className={cn("rounded-lg", heldThumb)} />
      <div className="flex items-center gap-2">
        <ColorPickerSlider channel="hue" className={heldThumb} />
        <ColorPickerEyeDropper className="-mr-2" />
      </div>
      <ColorField />
    </ColorPickerPanel>
  )
}

/** Reads hex, with or without the #, and any other solid CSS color. */
function ColorField() {
  const { value, setValue } = useColorPicker()
  // Undefined while the field shows the color instead of what is being typed.
  const [text, setText] = useState<string>()
  const hintId = useId()
  const typed = text === undefined ? undefined : parseColor(text)
  const wrong = !!text?.trim() && typed?.alpha !== 1

  const read = () => {
    if (text && typed?.alpha === 1) setValue(text)
    setText(undefined)
  }

  return (
    <div>
      <InputGroup>
        <InputGroupAddon>
          <ColorPickerSwatch />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Hex or CSS color"
          aria-invalid={wrong || undefined}
          aria-describedby={wrong ? hintId : undefined}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={text ?? value ?? ""}
          onChange={(event) => setText(event.currentTarget.value)}
          onBlur={read}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !wrong) read()
            if (event.key === "Escape") setText(undefined)
          }}
          className="font-mono"
        />
      </InputGroup>
      {wrong && (
        <p id={hintId} className="mt-2 text-xs text-muted-foreground">
          Try d4a017, teal or oklch(0.7 0.15 80).
        </p>
      )}
    </div>
  )
}
