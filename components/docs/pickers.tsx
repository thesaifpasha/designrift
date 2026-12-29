"use client"

import { Button } from "@/components/ui/button"
import type { ThemeSpec } from "@/lib/engine/spec"
import { TINTS } from "@/lib/engine/tints"
import { applyTheme, originOf, useSiteTheme } from "@/lib/theme-store"

/** Puts another theme on the whole site. */
export function ThemePicker({
  themes,
}: {
  themes: { name: string; spec: ThemeSpec }[]
}) {
  const current = useSiteTheme()
  return (
    <Options label="Theme of this website">
      {themes.map(({ name, spec }) => (
        <Option
          key={name}
          pressed={
            current.color === spec.color && current.canvas === spec.canvas
          }
          onSelect={(button) => applyTheme(spec, originOf(button))}
        >
          <span
            aria-hidden
            style={{ backgroundColor: spec.color }}
            className="size-3.5 rounded-full ring-1 ring-current/40"
          />
          {name}
        </Option>
      ))}
    </Options>
  )
}

/** Keeps the visitor's color and changes how far it reaches. */
export function TintPicker() {
  const current = useSiteTheme()
  return (
    <Options label="Tint of this website">
      {TINTS.map((tint) => (
        <Option
          key={tint}
          pressed={current.tint === tint}
          onSelect={(button) =>
            applyTheme({ ...current, tint }, originOf(button))
          }
        >
          <span className="capitalize">{tint}</span>
        </Option>
      ))}
    </Options>
  )
}

function Options({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap gap-2 rounded-lg border bg-card p-4"
    >
      {children}
    </div>
  )
}

function Option({
  pressed,
  onSelect,
  children,
}: {
  pressed: boolean
  onSelect: (button: Element) => void
  children: React.ReactNode
}) {
  return (
    <Button
      variant={pressed ? "default" : "secondary"}
      aria-pressed={pressed}
      onClick={({ currentTarget }) => onSelect(currentTarget)}
    >
      {children}
    </Button>
  )
}
