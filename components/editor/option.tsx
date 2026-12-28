"use client"

import { Radio } from "@ui-sdk/react/radio"
import { PlusIcon } from "lucide-react"

import { PickerPanel } from "@/components/color-picker-panel"
import { Hint } from "@/components/hint"
import {
  ColorPicker,
  ColorPickerContent,
  ColorPickerTrigger,
} from "@/components/reui/color-picker"
import { cn } from "@/lib/utils"
import { chosenFrame, growing, pressable } from "@/lib/feel"

/** One choice in a radio group: a small picture with its name below. */
export function Option({
  value,
  label,
  note,
  hideLabel,
  filled,
  className,
  children,
}: {
  value: string
  label: string
  /** Something more to say about it to people who can't see the picture. */
  note?: string
  /** Shows the name on hover instead of below the picture. */
  hideLabel?: boolean
  /** The picture is one solid color, so its frame keeps a gap. */
  filled?: boolean
  className?: string
  children: React.ReactNode
}) {
  const radio = (
    <Radio
      value={value}
      aria-label={note ? `${label}, ${note}` : label}
      className={cn(option, className)}
    >
      <Frame filled={filled}>{children}</Frame>
      {!hideLabel && <OptionName>{label}</OptionName>}
    </Radio>
  )
  return hideLabel ? <Hint label={label}>{radio}</Hint> : radio
}

/** The last choice of a list: any color at all, from a picker. */
export function OwnColor({
  label,
  value,
  start,
  compact,
  onDrag,
  onCommit,
  children,
}: {
  label: string
  /** The color, when it is one the list doesn't have. */
  value?: string
  /** Where the picker opens otherwise. */
  start: string
  /** A lower picture without the name below. */
  compact?: boolean
  onDrag: (color: string) => void
  onCommit: (color: string) => void
  /** Shows the color in use. */
  children: React.ReactNode
}) {
  return (
    <ColorPicker
      aria-label={value ? `${label}, ${value}` : label}
      value={value ?? start}
      onValueChange={(color) => color && onDrag(color)}
      onValueCommit={(color) => color && onCommit(color)}
    >
      <ColorPickerTrigger
        variant="ghost"
        data-checked={value ? "" : undefined}
        className={cn(
          option,
          "block h-auto border-0 p-0 hover:bg-transparent focus-visible:ring-0 aria-expanded:bg-transparent dark:hover:bg-transparent"
        )}
      >
        <Frame filled={compact}>
          {value ? (
            children
          ) : (
            <span
              className={cn(
                picture,
                "grid place-items-center border-dashed text-muted-foreground",
                compact ? "h-7 rounded-sm" : "h-10"
              )}
            >
              <PlusIcon />
            </span>
          )}
        </Frame>
        {!compact && <OptionName>Your own</OptionName>}
      </ColorPickerTrigger>
      <ColorPickerContent align="end" className={growing}>
        <PickerPanel />
      </ColorPickerContent>
    </ColorPicker>
  )
}

function Frame({
  filled,
  children,
}: {
  filled?: boolean
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "block",
        chosenFrame,
        filled
          ? "after:-inset-[3px] after:rounded-[calc(var(--radius-sm)*1.4)]"
          : "after:-inset-px after:rounded-[min(var(--radius-md),0.75rem)]"
      )}
    >
      {children}
    </span>
  )
}

function OptionName({ children }: { children: React.ReactNode }) {
  return (
    <span className="mt-1.5 block truncate text-center text-xs">
      {children}
    </span>
  )
}

const option = cn(
  pressable,
  "group min-w-0 rounded-md text-xs font-normal text-muted-foreground outline-none hover:text-foreground data-checked:text-foreground"
)

/** What every picture shares, so all lists answer the pointer alike. */
export const picture =
  "block w-full rounded-[min(var(--radius-md),0.75rem)] border transition-[border-color] duration-150 group-hover:border-border-hover group-focus-visible:ring-3 group-focus-visible:ring-ring"
