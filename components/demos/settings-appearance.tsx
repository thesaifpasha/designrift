"use client"

import { useId, useState } from "react"

import type { Appearance } from "./settings-data"
import type { SettingsState } from "./settings-live"
import { CornerArt, DensityArt, LayoutArt, ModeArt } from "./settings-looks"
import { Choice, Panel } from "./settings-parts"
import { RADIUS, Storefront } from "./settings-storefront"

const MODES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const
const LAYOUTS = [
  { value: "poster", label: "Poster" },
  { value: "grid", label: "Grid" },
  { value: "shelf", label: "Shelf" },
] as const
const CORNERS = [
  { value: "brand", label: "Theme" },
  { value: "square", label: "Square" },
  { value: "round", label: "Round" },
] as const
const DENSITIES = [
  { value: "airy", label: "Airy" },
  { value: "normal", label: "Normal" },
  { value: "tight", label: "Tight" },
] as const

/** Three drawings to pick from. */
function PicturePanel<Value extends string>({
  spot,
  title,
  options,
  value,
  onValueChange,
  draw,
}: {
  spot: string
  title: string
  options: readonly { value: Value; label: string }[]
  value: Value
  onValueChange: (value: Value) => void
  draw: (value: Value) => React.ReactNode
}) {
  const name = useId()
  return (
    <Panel spot={spot} className="flex flex-1 flex-col p-3">
      <h4 id={`${name}-title`} className="mb-2 px-1 font-semibold">
        {title}
      </h4>
      <div
        role="radiogroup"
        aria-labelledby={`${name}-title`}
        className="grid flex-1 grid-cols-3 gap-1.5"
      >
        {options.map((option) => (
          <Choice
            key={option.value}
            name={name}
            checked={option.value === value}
            onSelect={() => onValueChange(option.value)}
            className="flex flex-col p-1 pb-1.5 text-center text-xs font-medium hover:bg-accent hover:text-accent-foreground has-checked:bg-primary has-checked:text-primary-foreground"
          >
            {draw(option.value)}
            <span className="mt-1.5 block">{option.label}</span>
          </Choice>
        ))}
      </div>
    </Panel>
  )
}

export function AppearanceSection({
  draft: { appearance: look, shop },
  change,
}: SettingsState) {
  const [bag, setBag] = useState(0)
  const onChange = (patch: Partial<Appearance>) => change("appearance", patch)
  const front = {
    shop,
    look,
    bag,
    onAdd: () => setBag(bag + 1),
  }
  return (
    <div className="grid flex-1 gap-3 @2xl:grid-cols-[minmax(0,1fr)_19rem]">
      <Panel
        spot="front"
        className="flex flex-col overflow-hidden border-invert bg-invert p-2.5 pt-0 text-invert-foreground"
      >
        <p className="flex h-10 items-center gap-1.5 px-1.5 text-xs font-medium">
          <span aria-hidden className="size-2.5 rounded-full bg-primary" />
          <span aria-hidden className="size-2.5 rounded-full bg-highlight" />
          <span aria-hidden className="size-2.5 rounded-full bg-chart-4" />
          <span className="mx-auto truncate pr-9">Your shop front</span>
        </p>
        <div className="relative flex min-h-120 flex-1 overflow-hidden rounded-lg">
          <Storefront
            {...front}
            mode={look.mode === "dark" ? "dark" : "light"}
            className="min-w-0 flex-1"
          />
          {look.mode === "system" && (
            <div
              aria-hidden
              inert
              className="pointer-events-none absolute inset-0 flex [clip-path:inset(0_0_0_50%)]"
            >
              <Storefront {...front} mode="dark" className="min-w-0 flex-1" />
            </div>
          )}
        </div>
      </Panel>
      <div className="flex flex-col gap-3">
        <PicturePanel
          spot="mode"
          title="Light and dark"
          options={MODES}
          value={look.mode}
          onValueChange={(mode) => onChange({ mode })}
          draw={(mode) => <ModeArt mode={mode} />}
        />
        <PicturePanel
          spot="layout"
          title="Layout"
          options={LAYOUTS}
          value={look.layout}
          onValueChange={(layout) => onChange({ layout })}
          draw={(layout) => <LayoutArt layout={layout} />}
        />
        <PicturePanel
          spot="corners"
          title="Corners"
          options={CORNERS}
          value={look.corners}
          onValueChange={(corners) => onChange({ corners })}
          draw={(corners) => <CornerArt radius={RADIUS[corners]} />}
        />
        <PicturePanel
          spot="density"
          title="Density"
          options={DENSITIES}
          value={look.density}
          onValueChange={(density) => onChange({ density })}
          draw={(density) => <DensityArt density={density} />}
        />
      </div>
    </div>
  )
}
