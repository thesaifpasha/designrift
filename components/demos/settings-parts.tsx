"use client"

import { createContext, useContext, useId, useState } from "react"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { GROUNDS, type Mark, type Shop } from "./settings-data"
import { Tile } from "./showcase-tiles"

/** The panel the search just jumped to. */
export const SpotContext = createContext<string | null>(null)

/** A tile the search can find. */
export function Panel({
  spot,
  className,
  ...props
}: React.ComponentProps<typeof Tile> & { spot: string }) {
  const found = useContext(SpotContext) === spot
  return (
    <Tile
      data-spot={spot}
      tabIndex={-1}
      className={cn(
        "relative outline-none",
        found && "ring-3 ring-ring ring-offset-2 ring-offset-background",
        className
      )}
      {...props}
    />
  )
}

/** Complains once you leave the field, not while you type. */
export function TextField({
  label,
  value,
  error,
  defaultShown = !!error,
  strict = true,
  onValueChange,
  className,
  onBlur,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "value" | "onChange"> & {
  label: string
  value: string
  error?: string
  /** Whether an error shows before you have been in the field. */
  defaultShown?: boolean
  /** Whether leaving the field is enough to complain. */
  strict?: boolean
  onValueChange: (value: string) => void
}) {
  const id = useId()
  const [left, setLeft] = useState(defaultShown)
  const shown = left ? error : undefined
  return (
    <Field className={cn("gap-1.5", className)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        value={value}
        autoComplete="off"
        aria-invalid={!!shown || undefined}
        aria-describedby={shown ? `${id}-error` : undefined}
        onChange={(event) => onValueChange(event.target.value)}
        onBlur={(event) => {
          if (strict) setLeft(true)
          onBlur?.(event)
        }}
        {...props}
      />
      {shown && (
        <FieldError id={`${id}-error`} className="text-xs">
          {shown}
        </FieldError>
      )}
    </Field>
  )
}

/** Any drawing as a radio button. Arrow keys move between those with one name. */
export function Choice({
  name,
  label,
  checked,
  onSelect,
  className,
  children,
}: {
  name: string
  /** Leave it out when the children already say it. */
  label?: string
  checked: boolean
  onSelect: () => void
  className?: string
  children?: React.ReactNode
}) {
  return (
    <label
      className={cn(
        "relative block press rounded-lg has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        className
      )}
    >
      <input
        type="radio"
        name={name}
        aria-label={label}
        checked={checked}
        onChange={onSelect}
        className="absolute inset-0 z-10 size-full cursor-pointer appearance-none opacity-0"
      />
      {children}
    </label>
  )
}

const TONES = {
  plain: {
    track: "bg-muted",
    marker: "bg-primary",
    checked: "has-checked:text-primary-foreground",
  },
  /** On a tinted panel. */
  tint: {
    track: "bg-card text-card-foreground",
    marker: "bg-primary",
    checked: "has-checked:text-primary-foreground",
  },
  /** On a field of the main color the two trade places. */
  primary: {
    track: "bg-primary-foreground/15",
    marker: "bg-primary-foreground",
    checked: "has-checked:text-(color:--primary)",
  },
}

/** The marker slides, so you can see where the choice went. */
export function Segments<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  tone = "plain",
  className,
}: {
  label: string
  options: { value: Value; label: string }[]
  value: Value
  onValueChange: (value: Value) => void
  tone?: keyof typeof TONES
  className?: string
}) {
  const name = useId()
  const { track, marker, checked } = TONES[tone]
  const index = options.findIndex((option) => option.value === value)
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("relative flex rounded-lg p-1", track, className)}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-1 left-1 rounded-md transition-transform duration-200 ease-in-out motion-reduce:transition-none",
          marker
        )}
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {options.map((option) => (
        <Choice
          key={option.value}
          name={name}
          checked={option.value === value}
          onSelect={() => onValueChange(option.value)}
          className={cn(
            "flex h-7 flex-1 items-center justify-center rounded-md px-2.5 text-xs font-medium whitespace-nowrap",
            checked
          )}
        >
          <span className="relative">{option.label}</span>
        </Choice>
      ))}
    </div>
  )
}

const LEAVES = [30, 46, 62, 78]

/** The logo of the shop on a 120 by 120 grid, in the text color around it. */
export function ShopMark({
  mark,
  name,
  className,
}: {
  mark: Mark
  name: string
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden
      className={cn("fill-current", className)}
    >
      {mark === "hill" && (
        <>
          <circle cx="82" cy="36" r="17" />
          <path d="M34 104c6-34 22-54 40-54s34 20 40 54z" opacity="0.5" />
          <path d="M6 104c5-26 17-42 32-42s28 16 34 42z" />
        </>
      )}
      {mark === "fern" && (
        <>
          <path d="M57 26h6v82h-6z" />
          <path d="M60 6c9 8 9 20 0 28-9-8-9-20 0-28z" />
          {LEAVES.map((y, index) => (
            <g key={y} opacity={index % 2 ? 0.6 : 1}>
              <path
                d={`M63 ${y + 16}c2-15 14-23 ${30 + index * 3}-20-2 14-14 22-${30 + index * 3} 20z`}
              />
              <path
                d={`M57 ${y + 16}c-2-15-14-23-${30 + index * 3}-20 2 14 14 22 ${30 + index * 3} 20z`}
              />
            </g>
          ))}
        </>
      )}
      {mark === "house" && (
        <>
          <path d="M60 12l50 42H10z" />
          <path
            fillRule="evenodd"
            d="M22 60h76v46H22zM50 106h20V88a10 10 0 0 0-20 0z"
            opacity="0.6"
          />
        </>
      )}
      {mark === "sun" && (
        <>
          <path d="M26 84a34 34 0 0 1 68 0z" />
          <path d="M8 92h104v8H8z" opacity="0.5" />
          {[-72, -36, 0, 36, 72].map((angle) => (
            <rect
              key={angle}
              x="56"
              y="20"
              width="8"
              height="20"
              transform={`rotate(${angle} 60 84)`}
              opacity="0.6"
            />
          ))}
        </>
      )}
      {mark === "letter" && (
        <text
          x="60"
          y="98"
          textAnchor="middle"
          fontSize="112"
          className="headline"
        >
          {name.trim().charAt(0).toUpperCase() || "?"}
        </text>
      )}
    </svg>
  )
}

/** The logo on its own ground. */
export function ShopLogo({
  shop,
  className,
}: {
  shop: Pick<Shop, "mark" | "ground" | "name">
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-lg",
        GROUNDS[shop.ground].className,
        className
      )}
    >
      <ShopMark mark={shop.mark} name={shop.name} className="size-[70%]" />
    </span>
  )
}
