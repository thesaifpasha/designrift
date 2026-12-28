"use client"

import { PlusIcon, XIcon } from "lucide-react"
import { useId } from "react"

import { PickerPanel } from "@/components/color-picker-panel"
import {
  ColorPicker,
  ColorPickerContent,
  ColorPickerSwatch,
  ColorPickerTrigger,
} from "@/components/reui/color-picker"
import { Button } from "@/components/ui/button"
import { growing } from "@/lib/feel"

import { useEditor } from "./editor-provider"
import { Section } from "./section"
import { turnHue } from "./shuffle"

export function SecondColorSection() {
  const { spec, drag, change } = useEditor()
  const { secondary } = spec
  const triggerId = useId()
  // Far enough around the wheel to see what a second color does.
  const start = secondary ?? turnHue(spec.color, 150)

  return (
    <Section
      title="Second color"
      action={
        <div className="flex items-center gap-1">
          <ColorPicker
            id={triggerId}
            aria-label={
              secondary ? `Second color, ${secondary}` : "Add a second color"
            }
            value={start}
            onValueChange={(color) => color && drag({ secondary: color })}
            onValueCommit={(color) => color && change({ secondary: color })}
            onOpenChange={(open) => {
              // Adding a color shows what it does right away.
              if (open && !secondary) change({ secondary: start })
            }}
          >
            <ColorPickerTrigger size="sm">
              {secondary ? (
                <>
                  <ColorPickerSwatch data-icon="inline-start" />
                  <span className="font-mono text-xs">{secondary}</span>
                </>
              ) : (
                <>
                  <PlusIcon data-icon="inline-start" />
                  Add
                </>
              )}
            </ColorPickerTrigger>
            <ColorPickerContent align="end" className={growing}>
              <PickerPanel />
            </ColorPickerContent>
          </ColorPicker>
          {secondary && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Remove the second color"
              className="-mr-2"
              onClick={() => {
                change({ secondary: undefined })
                document.getElementById(triggerId)?.focus()
              }}
            >
              <XIcon />
            </Button>
          )}
        </div>
      }
    >
      <p className="text-xs text-pretty text-muted-foreground">
        Colors secondary buttons and half the charts, and gives you{" "}
        <code className="font-mono text-foreground">highlight</code> at full
        strength.
      </p>
    </Section>
  )
}
