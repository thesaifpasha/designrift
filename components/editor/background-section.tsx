"use client"

import { RadioGroup } from "@ui-sdk/react/radio"
import { useId } from "react"

import type { ThemeSpec } from "@/lib/engine/spec"
import type { Tint } from "@/lib/engine/tints"
import { cn } from "@/lib/utils"

import { useEditor } from "./editor-provider"
import { Option, OwnColor, picture } from "./option"
import { LockButton, Section } from "./section"
import { ThemeSample } from "./theme-sample"
import type { Sample } from "./types"

const PRIMARY = "primary"

const STRENGTHS: { value: Tint; label: string }[] = [
  { value: "none", label: "None" },
  { value: "soft", label: "Soft" },
  { value: "rich", label: "Rich" },
  { value: "full", label: "Full" },
]

/** Two questions: which color the backgrounds take, and how much of it. */
export function BackgroundSection() {
  const { spec } = useEditor()
  const colorId = useId()
  const strengthId = useId()
  return (
    <Section title="Background">
      <h3 id={colorId} className="mb-2 text-xs text-muted-foreground">
        Which color
      </h3>
      <BackgroundColors labelledBy={colorId} />
      <div className="mt-3 mb-1 flex h-8 items-center justify-between">
        <h3 id={strengthId} className="text-xs text-muted-foreground">
          How much of it
        </h3>
        <LockButton name="tint" label="this background strength" />
      </div>
      <StrengthPicker />
      <p className="mt-3 text-xs text-pretty text-muted-foreground">
        <Effect spec={spec} />
      </p>
    </Section>
  )
}

function BackgroundColors({ labelledBy }: { labelledBy: string }) {
  const { spec, facts, drag, change } = useEditor()
  const { primary, neutrals, own, suggested } = facts.backgrounds
  const known = neutrals.find(({ color }) => color === spec.canvas)
  const tinted = spec.tint !== "none"
  // Without any strength no color shows, so picking one turns it up a little.
  const wear = (canvas?: string): Partial<ThemeSpec> => ({
    canvas,
    tint: tinted ? spec.tint : "soft",
  })
  const pick = (name: string) =>
    change(wear(neutrals.find((it) => it.name === name)?.color))

  return (
    <div className="grid grid-cols-4 gap-x-2 gap-y-3">
      <RadioGroup
        aria-labelledby={labelledBy}
        value={tinted ? (spec.canvas ? (known?.name ?? null) : PRIMARY) : null}
        onValueChange={(name) => name && pick(name)}
        className="contents"
      >
        <Option value={PRIMARY} label="Same as primary" className="col-span-2">
          <PageSwatch sample={primary} />
        </Option>
        {neutrals.map(({ name, sample }) => (
          <Option
            key={name}
            value={name}
            label={name}
            note={name === suggested ? "suggested" : undefined}
          >
            <PageSwatch sample={sample}>
              {name === suggested && "Suggested"}
            </PageSwatch>
          </Option>
        ))}
      </RadioGroup>
      <OwnColor
        label="Your own background color"
        value={tinted && !known ? spec.canvas : undefined}
        start={spec.canvas ?? spec.color}
        onDrag={(color) => drag(wear(color))}
        onCommit={(color) => change(wear(color))}
      >
        <PageSwatch sample={own} />
      </OwnColor>
    </div>
  )
}

/** The page a color makes, with the edge of a card on it. */
function PageSwatch({
  sample,
  children,
}: {
  sample: Sample
  children?: React.ReactNode
}) {
  return (
    <span
      aria-hidden
      style={sample}
      className={cn(
        picture,
        "grid h-10 place-items-center overflow-hidden border-(--sample-line) bg-(--sample-page) text-[0.625rem] font-medium text-(--sample-text)"
      )}
    >
      {children}
    </span>
  )
}

export function StrengthPicker({ compact }: { compact?: boolean }) {
  const { spec, facts, change } = useEditor()
  return (
    <RadioGroup
      data-values
      aria-label="Background strength"
      value={spec.tint}
      onValueChange={(tint) => tint && change({ tint: tint as Tint })}
      className={cn("grid grid-cols-4", compact ? "flex-1 gap-1.5" : "gap-2")}
    >
      {STRENGTHS.map(({ value, label }) => (
        <Option key={value} value={value} label={label} hideLabel={compact}>
          <ThemeSample
            sample={facts.tints[value]}
            compact={compact}
            className={cn(picture, "flex", compact ? "h-11" : "h-18")}
          />
        </Option>
      ))}
    </RadioGroup>
  )
}

/** Says in one line what the two choices do together. */
function Effect({ spec }: { spec: ThemeSpec }) {
  const { facts } = useEditor()
  const neutral = facts.backgrounds.neutrals.find(
    ({ color }) => color === spec.canvas
  )
  const color = spec.canvas
    ? (neutral?.name ?? "your own color")
    : "the primary color"
  switch (spec.tint) {
    case "none":
      return "Pure gray, no color in the backgrounds."
    case "soft":
      return `A hint of ${color} in every background.`
    case "rich":
      return `Every background is clearly tinted with ${color}.`
    case "full":
      return `The whole page wears ${color}.`
  }
}
