import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider"

import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import { Tile } from "./showcase-tiles"

/*
 * What a tile is painted with. --ground and --on hold the same pair, so a
 * button on the tile can trade the two and stand out on every ground.
 */
export const GROUNDS = {
  card: "[--ground:var(--card)] [--on:var(--card-foreground)]",
  tint: "border-primary-6 bg-primary-3 text-primary-12 [--ground:var(--primary-3)] [--on:var(--primary-12)]",
  primary:
    "border-primary bg-primary text-primary-foreground [--ground:var(--primary)] [--on:var(--primary-foreground)]",
  secondary:
    "border-transparent bg-secondary text-secondary-foreground [--ground:var(--secondary)] [--on:var(--secondary-foreground)]",
  highlight:
    "border-transparent bg-highlight text-highlight-foreground [--ground:var(--highlight)] [--on:var(--highlight-foreground)]",
  invert:
    "border-transparent bg-invert text-invert-foreground [--ground:var(--invert)] [--on:var(--invert-foreground)]",
  destructive:
    "border-transparent bg-destructive text-background [--ground:var(--destructive)] [--on:var(--background)]",
  success:
    "border-transparent bg-success text-success-foreground [--ground:var(--success)] [--on:var(--success-foreground)]",
  warning:
    "border-transparent bg-warning text-warning-foreground [--ground:var(--warning)] [--on:var(--warning-foreground)]",
  info: "border-transparent bg-info text-info-foreground [--ground:var(--info)] [--on:var(--info-foreground)]",
} as const

export type Ground = keyof typeof GROUNDS

/**
 * Drawings use the main and the second color. On a tile filled with either, they
 * take its text color instead, because in many themes the two are the same.
 */
export const PRINT: Partial<Record<Ground, string>> = {
  primary:
    "[--highlight:var(--on)] [--primary:color-mix(in_oklab,var(--on)_70%,var(--ground))]",
  highlight:
    "[--highlight:color-mix(in_oklab,var(--on)_70%,var(--ground))] [--primary:var(--on)]",
}

export function Slab({
  ground = "card",
  className,
  ...props
}: React.ComponentProps<"section"> & { ground?: Ground }) {
  return <Tile className={cn(GROUNDS[ground], className)} {...props} />
}

/** A filled button in the text color of the tile it lies on. */
export const SOLID =
  "bg-(color:--on) text-(color:--ground) hover:bg-(color:--on)/90 active:bg-(color:--on)/80 focus-visible:border-(color:--ground) focus-visible:ring-(color:--on)/60"
/** Its quiet neighbor. */
export const OUTLINE =
  "border-(color:--on)/40 bg-transparent text-(color:--on) hover:border-(color:--on) hover:bg-transparent hover:text-(color:--on) focus-visible:border-(color:--on) focus-visible:ring-(color:--on)/40 dark:border-(color:--on)/40 dark:bg-transparent dark:hover:bg-transparent"
/** Focus on things that are no stock buttons, on any ground. */
export const FOCUS =
  "outline-none focus-visible:ring-3 focus-visible:ring-(color:--on)/50"

export const PRICES: Record<string, number> = {
  "Stoneware mug": 18,
  "Ribbed pasta bowl": 24,
  "Speckled serving platter": 58,
  "Glazed bud vase": 32,
  "Linen duvet cover": 168,
  "Linen napkins, set of 4": 36,
  "Waffle bath towel": 42,
  "Paper globe lamp": 74,
  "Brass reading lamp": 128,
  "Enamel stockpot": 96,
  "Oak chopping board": 48,
  "Cherry wood spoon": 14,
  "Beeswax candles, pair": 16,
  "Wool throw": 112,
}

/** A small picture of a product. */
export function Thumb({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-md bg-secondary",
        className
      )}
    >
      <ProductArt name={name} className="size-4/5" />
    </span>
  )
}

/** The stock slider can't name its thumbs, so this one is put together here. */
export function RangeSlider({
  label,
  thumbs,
  value,
  onValueChange,
  ...props
}: {
  label: string
  /** One name for each value. */
  thumbs: string[]
  value: number[]
  onValueChange: (value: number[]) => void
  max: number
  step?: number
  disabled?: boolean
}) {
  return (
    <Slider
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange([next].flat())}
      thumbAlignment="edge"
      className="w-full"
      {...props}
    >
      <SliderControl className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50">
        <SliderTrack className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <SliderIndicator className="h-full bg-primary" />
        </SliderTrack>
        {thumbs.map((name, index) => (
          <SliderThumb
            key={name}
            index={index}
            aria-label={name}
            className="block size-4 shrink-0 rounded-full border border-primary bg-background ring-ring/50 transition-[box-shadow] hover:ring-4 has-focus-visible:ring-4"
          />
        ))}
      </SliderControl>
    </Slider>
  )
}
