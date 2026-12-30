"use client"

import { useEffect } from "react"

import { cn } from "@/lib/utils"

import { Flourish, Gem, SKIN, TONES, type Tone } from "./game-fantasy-jewels"

export {
  Flourish,
  Gem,
  Gems,
  SKIN,
  Star,
  TONES,
  type Tone,
} from "./game-fantasy-jewels"
export { Halo, Medallion } from "./game-fantasy-medal"

/**
 * Winter Nouveau: Federo by Cyreal (SIL Open Font License 1.1), cut down to the
 * letters this game uses. The name Federo is reserved for the complete font.
 */
const DISPLAY = '"Winter Nouveau", var(--font-display), sans-serif'

let font: Promise<FontFace> | undefined

/** Fetches the headline font the first time somebody opens the game. */
export function useGameFont() {
  useEffect(() => {
    font ??= (async () => {
      const file = new URL("./game-fantasy-display.woff2", import.meta.url)
      const face = new FontFace("Winter Nouveau", `url(${file.href})`)
      document.fonts.add(face)
      return face.load()
    })()
  }, [])
}

/** A name or a headline in the letters of the turn of the century. */
export function Title({
  as: Tag = "h3",
  className,
  ...props
}: React.ComponentProps<"h3"> & { as?: "h2" | "h3" | "h4" | "p" | "span" }) {
  return (
    <Tag
      style={{ fontFamily: DISPLAY }}
      className={cn("text-lg leading-tight tracking-wide", className)}
      {...props}
    />
  )
}

/** The small print above and beside things. */
export function Caption({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "text-[0.625rem] leading-none font-medium tracking-[0.14em] text-muted-foreground uppercase",
        className
      )}
      {...props}
    />
  )
}

/** The key that does it, as a small engraved cap. */
export function Key({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "grid h-4 min-w-4 place-items-center rounded-sm border border-(--metal) bg-popover px-0.5 font-mono text-[0.625rem] leading-none font-medium text-popover-foreground shadow-[inset_0_-1.5px_0_var(--metal)] pointer-coarse:hidden",
        className
      )}
      {...props}
    />
  )
}

/** A thin line with a stone in its middle. */
export function Divider({
  tone = "highlight",
  className,
}: {
  tone?: Tone
  className?: string
}) {
  const line = "h-px flex-1 from-transparent to-(--metal)"
  return (
    <div aria-hidden className={cn("flex items-center gap-1.5", className)}>
      <span className={cn(line, "bg-linear-to-r")} />
      <Gem tone={tone} cut="diamond" className="size-2.5" />
      <span className={cn(line, "bg-linear-to-l")} />
    </div>
  )
}

/**
 * The panel everything sits in: a plate with an engraved second line, and the
 * whiplash line growing out of two of its corners. Text on it is card text.
 */
export function Frame({
  title,
  caption,
  aside,
  tone,
  plain = false,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  /** Small print above the title. */
  caption?: React.ReactNode
  /** Goes to the right of the title, such as a count or a button. */
  aside?: React.ReactNode
  /** The color of the buds in the corners. */
  tone?: Tone
  /** Without the ornaments, for small plates inside a frame. */
  plain?: boolean
}) {
  return (
    <section
      className={cn(
        SKIN,
        tone && TONES[tone],
        "relative isolate flex min-w-0 flex-col rounded-lg border border-(--metal) bg-card/90 text-sm text-card-foreground shadow-[inset_0_1px_0_var(--metal-hi),inset_0_0_24px_-12px_var(--metal-lo)]",
        plain ? "p-3" : "p-4 pt-3.5",
        className
      )}
      {...props}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[3px] -z-10 rounded-[calc(var(--radius-lg)-3px)] border border-(--metal)/35"
      />
      {!plain && (
        <>
          <Flourish className="absolute -top-px -left-px -z-10 opacity-90" />
          <Flourish className="absolute -right-px -bottom-px -z-10 scale-[-1] opacity-90" />
        </>
      )}
      {(title || aside) && (
        <header className="mb-3 flex items-end gap-3 pl-7">
          <div className="min-w-0 flex-1">
            {caption && <Caption className="mb-1 block">{caption}</Caption>}
            <Title className="truncate">{title}</Title>
          </div>
          {aside}
        </header>
      )}
      {children}
    </section>
  )
}

const BUTTONS = {
  /** The one thing to do here. */
  forged:
    "bg-primary text-primary-foreground shadow-[inset_0_1px_0_var(--primary-hover),inset_0_-2px_0_var(--primary-active)] after:border-primary-foreground/30 hover:bg-primary-hover active:bg-primary-active",
  quiet:
    "bg-secondary text-secondary-foreground shadow-[inset_0_0_0_1px_var(--metal)] after:border-transparent hover:bg-secondary-hover active:bg-secondary-active",
}

/** A button struck from metal, with a second line engraved along its edge. */
export function GameButton({
  kind = "quiet",
  className,
  ...props
}: React.ComponentProps<"button"> & { kind?: keyof typeof BUTTONS }) {
  return (
    <button
      type="button"
      className={cn(
        "relative inline-flex h-9 press items-center justify-center gap-2 rounded-md px-4 text-sm font-medium outline-none after:pointer-events-none after:absolute after:inset-[3px] after:rounded-[calc(var(--radius-md)-3px)] after:border focus-visible:ring-3 focus-visible:ring-ring/60 disabled:opacity-50",
        BUTTONS[kind],
        className
      )}
      {...props}
    />
  )
}

/**
 * A bar of something that runs out. What was just lost stays for a moment as a
 * pale chip, then follows.
 */
export function Bar({
  value,
  max,
  tone = "destructive",
  label,
  marks = [],
  className,
}: {
  value: number
  max: number
  tone?: Tone
  /** What it measures, for screen readers. */
  label: string
  /** Shares from 0 to 1 that get a notch, such as the phases of a fight. */
  marks?: number[]
  className?: string
}) {
  const share = Math.min(1, Math.max(0, value / max))
  const fill =
    "absolute inset-0 origin-left ease-out motion-reduce:transition-none"
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={cn(
        SKIN,
        TONES[tone],
        "relative h-3 overflow-hidden rounded-sm border border-(--metal) bg-(--metal-lo)/30 shadow-[inset_0_2px_3px_var(--metal-lo)]",
        className
      )}
    >
      <span
        style={{ scale: `${share} 1` }}
        className={cn(
          fill,
          "bg-foreground/60 transition-[scale] delay-300 duration-500"
        )}
      />
      <span
        style={{ scale: `${share} 1` }}
        className={cn(fill, "bg-(--tone) transition-[scale] duration-200")}
      />
      <span className="absolute inset-x-0 top-0 h-1/3 bg-(--metal-hi)/25" />
      {marks.map((mark) => (
        <span
          key={mark}
          style={{ left: `${mark * 100}%` }}
          className="absolute inset-y-0 w-px bg-(--metal-hi)"
        />
      ))}
    </div>
  )
}
