import { cn } from "@/lib/utils"

/*
 * The look of the modern game: instruments on the glass of a helmet. Everything
 * is thin and exact, and every slant is the cut of the logo, 40 degrees from the
 * vertical and falling to the right. Corners are cut at the top right and the
 * bottom left only, because only there the cut has that direction.
 */

/** How far a cut of this height reaches sideways: the tangent of 40 degrees. */
const LEAN = 0.839

/**
 * Numbers and short codes in the typeface of a cockpit: B612 Mono Bold (The B612
 * Project Authors, SIL Open Font License 1.1), cut down to what the game shows.
 * Comma, point, colon and slash were made narrower, so "1,550" and "1:10" read
 * as one number, and with that change it carries a name of its own.
 */
export const DIGITS =
  "[font-family:'Hangar_Mono',var(--font-mono),monospace] font-bold tabular-nums"

let isFontLoading = false

/** Fetches the typeface once, as soon as a game is on screen. */
export function loadDigits() {
  if (isFontLoading) return
  isFontLoading = true
  const file = new URL("./game-modern-mono.woff2", import.meta.url)
  const face = new FontFace("Hangar Mono", `url(${file})`, { weight: "700" })
  void face.load().then((loaded) => document.fonts.add(loaded))
}

type Cut = "top" | "bottom" | "both" | "none"

/** The outline of a plate with cut corners, for clip-path. `size` is the height of a cut. */
export function plateOf(cut: Cut, size = 10) {
  const wide = `${(size * LEAN).toFixed(1)}px`
  const top = cut === "top" || cut === "both"
  const bottom = cut === "bottom" || cut === "both"
  return `polygon(0 0, ${top ? `calc(100% - ${wide}) 0, 100% ${size}px` : "100% 0"}, 100% 100%, ${
    bottom ? `${wide} 100%, 0 calc(100% - ${size}px)` : "0 100%"
  })`
}

const TONES = {
  card: "before:bg-card text-card-foreground",
  popover: "before:bg-popover text-popover-foreground",
  primary: "before:bg-primary text-primary-foreground",
  muted: "before:bg-muted text-foreground",
}

/**
 * A plate of glass with a hairline around it, the cut included. Over the scene
 * it lets a little of it through, but stays solid enough for text.
 */
export function Plate({
  cut = "top",
  size = 10,
  tone = "card",
  glass = false,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  cut?: Cut
  /** The height of a cut in pixels. */
  size?: number
  tone?: keyof typeof TONES
  /** Over the scene: nine tenths solid. */
  glass?: boolean
}) {
  return (
    <div
      {...props}
      style={{ "--plate": plateOf(cut, size), ...style } as React.CSSProperties}
      className={cn(
        "relative isolate bg-border [clip-path:var(--plate)] before:absolute before:inset-px before:-z-10 before:[clip-path:var(--plate)]",
        TONES[tone],
        glass && "bg-border/90 before:opacity-90",
        className
      )}
    >
      {children}
    </div>
  )
}

/** The frame of one of the six elements below the game: a number, what it is, and its content. */
export function Panel({
  index,
  title,
  caption,
  aside,
  className,
  children,
}: {
  /** Its place among the elements, from 1. */
  index: number
  title: string
  caption?: string
  /** A control or a figure at the right of the head. */
  aside?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <Plate
      cut="both"
      size={14}
      className={cn("flex min-w-0 flex-col", className)}
    >
      <header className="flex items-center gap-3 border-b px-4 py-2.5 pr-5">
        <span className={cn(DIGITS, "text-xs text-primary-text")}>
          {String(index).padStart(2, "0")}
        </span>
        <span aria-hidden className="h-4 w-px skew-x-[40deg] bg-border-hover" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold tracking-wide uppercase">
            {title}
          </h3>
          {caption && <Caption className="truncate">{caption}</Caption>}
        </div>
        {aside}
      </header>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </Plate>
  )
}

/** The smallest text: what a number is, in capitals. */
export function Caption({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      {...props}
      className={cn(
        "text-[0.625rem] leading-tight font-medium tracking-[0.14em] text-muted-foreground uppercase",
        className
      )}
    />
  )
}

/** A key of the keyboard, as it is printed on the control that it presses. */
export function Key({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      {...props}
      className={cn(
        DIGITS,
        "grid h-4 min-w-4 place-items-center rounded-xs border border-border-hover bg-background px-1 text-[0.625rem] leading-none text-foreground pointer-coarse:hidden",
        className
      )}
    />
  )
}

const FILLS = {
  primary: "bg-primary",
  highlight: "bg-highlight",
  foreground: "bg-foreground",
  destructive: "bg-destructive",
  success: "bg-success",
  warning: "bg-warning",
}
export type Fill = keyof typeof FILLS

/**
 * A bar of slanted segments. What was just lost stays for a moment as a pale
 * chip and then drains away, so the eye catches how much it was.
 */
export function Segments({
  value,
  most,
  count,
  fill = "primary",
  label,
  className,
}: {
  value: number
  most: number
  count: number
  fill?: Fill
  label: string
  className?: string
}) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={most}
      className={cn("flex h-2.5 gap-[3px] px-1", className)}
    >
      {Array.from({ length: count }, (_, index) => {
        const share = Math.min(1, Math.max(0, (value / most) * count - index))
        return (
          <span
            key={index}
            className="relative flex-1 skew-x-[40deg] overflow-hidden bg-foreground/15"
          >
            <span
              style={{ scale: `${share} 1` }}
              className="absolute inset-0 origin-left bg-foreground/55 transition-[scale] delay-300 duration-500 ease-out motion-reduce:transition-none"
            />
            <span
              style={{ scale: `${share} 1` }}
              className={cn(
                "absolute inset-0 origin-left transition-[scale] duration-150 ease-out motion-reduce:transition-none",
                FILLS[fill]
              )}
            />
          </span>
        )
      })}
    </div>
  )
}

/** A thin bar for comparing: how much, and a mark where it was before. */
export function Gauge({
  share,
  was,
  fill = "primary",
  className,
}: {
  /** From 0 to 1. */
  share: number
  was?: number
  fill?: Fill
  className?: string
}) {
  return (
    <div className={cn("relative h-1.5 bg-foreground/15", className)}>
      <span
        style={{ scale: `${Math.min(1, Math.max(0, share))} 1` }}
        className={cn(
          "absolute inset-0 origin-left transition-[scale] duration-200 ease-out motion-reduce:transition-none",
          FILLS[fill]
        )}
      />
      {was !== undefined && (
        <span
          style={{ left: `${Math.min(1, Math.max(0, was)) * 100}%` }}
          className="absolute -inset-y-0.5 w-px bg-foreground"
        />
      )}
    </div>
  )
}

const BUTTONS = {
  solid:
    "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
  quiet:
    "bg-secondary text-secondary-foreground hover:bg-secondary-hover active:bg-secondary-active",
  ghost:
    "bg-accent text-accent-foreground hover:bg-accent-hover active:bg-accent-active",
}

/** A button with the cut at its top right. The focus ring lies inside, where the cut can't hide it. */
export function CutButton({
  variant = "quiet",
  cut = "top",
  size = 8,
  className,
  style,
  ...props
}: React.ComponentProps<"button"> & {
  variant?: keyof typeof BUTTONS
  cut?: Cut
  size?: number
}) {
  return (
    <button
      type="button"
      {...props}
      style={{ clipPath: plateOf(cut, size), ...style }}
      className={cn(
        "inline-flex h-8 press items-center justify-center gap-2 px-3.5 text-xs font-semibold tracking-wide uppercase outline-none focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring disabled:opacity-50",
        BUTTONS[variant],
        className
      )}
    />
  )
}
