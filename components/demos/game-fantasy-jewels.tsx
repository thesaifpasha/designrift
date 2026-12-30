import { useId } from "react"

import { cn } from "@/lib/utils"

/**
 * The metal that everything in this world is forged from. It is mixed from the
 * main color: dark bronze on light themes, pale silver on dark ones.
 */
export const SKIN =
  "[--metal:var(--primary-11)] [--metal-hi:var(--primary-7)] [--metal-lo:var(--primary-12)] dark:[--metal:var(--primary-8)] dark:[--metal-hi:var(--primary-11)] dark:[--metal-lo:var(--primary-5)]"

/** The color of a gem, a liquid or a kind of magic. */
export type Tone =
  | "metal"
  | "primary"
  | "highlight"
  | "destructive"
  | "info"
  | "success"
  | "warning"

/** Sets `--tone`. The status colors use their text shade, which glows in the dark. */
export const TONES: Record<Tone, string> = {
  metal: "[--tone:var(--metal)]",
  primary: "[--tone:var(--primary)]",
  highlight: "[--tone:var(--highlight)]",
  destructive: "[--tone:var(--destructive)]",
  info: "[--tone:var(--info-text)]",
  success: "[--tone:var(--success-text)]",
  warning: "[--tone:var(--warning-text)]",
}

/** From the top left, where the light comes from, to the shade. */
export function MetalGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stopColor="var(--metal-hi)" />
      <stop offset="0.45" stopColor="var(--metal)" />
      <stop offset="1" stopColor="var(--metal-lo)" />
    </linearGradient>
  )
}

export const STAR =
  "M0-6C.7-1.6 1.6-.7 6 0 1.6.7.7 1.6 0 6-.7 1.6-1.6.7-6 0-1.6-.7-.7-1.6 0-6Z"

/** A star with four points, as on the halo of the Zodiac. */
export function Star({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-6 -6 12 12" className={cn("size-3", className)}>
      <path d={STAR} fill="currentColor" />
    </svg>
  )
}

/**
 * The line of this world: it runs along an edge, swings away from it and rolls
 * up around a bud. Drawn for a top left corner; turn it with `scale-x-[-1]` and
 * `scale-y-[-1]` for the others.
 */
export function Flourish({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg
      aria-hidden
      viewBox="0 0 96 44"
      fill="none"
      strokeLinecap="round"
      className={cn("pointer-events-none h-11 w-24", className)}
    >
      <defs>
        <MetalGradient id={id} />
      </defs>
      <g stroke={`url(#${id})`}>
        <path
          d="M95 2.5C70 2.5 44 1 27 5 12 8.5 3.5 18 5.5 28c1.6 8 11 11.5 16 5.5 3.6-4.3 1-10.5-4-10.2-3.2.2-4.6 3.4-3 5.4"
          strokeWidth="2"
        />
        <path d="M2.5 43C2 34 1.5 22 6 14" strokeWidth="1.5" opacity="0.9" />
        <path
          d="M64 3.2C52 6 43 13 41.5 23c-.8 5.5 3.8 8.8 7 5.5"
          strokeWidth="1.2"
        />
        <path d="M27 5c5 3.5 6.5 9 4 14" strokeWidth="1" opacity="0.8" />
      </g>
      <path
        d="M30 20.5c2.8-1.8 6.3-.6 7.6 2.7-3 1.6-6.4.6-7.6-2.7Z"
        fill="var(--metal)"
      />
      <circle cx="14.8" cy="26.6" r="2.2" fill="var(--tone,var(--metal-hi))" />
      <circle cx="48.8" cy="27.8" r="1.4" fill="var(--metal-hi)" />
    </svg>
  )
}

const GEMS = {
  round: "M0-5A5 5 0 1 1 0 5 5 5 0 1 1 0-5Z",
  diamond: "M0-5.8 4.8 0 0 5.8-4.8 0Z",
  drop: "M0-6C2.8-2.4 4.6-.2 4.6 2.2A4.6 4.6 0 0 1-4.6 2.2C-4.6-.2-2.8-2.4 0-6Z",
  shield: "M-4.5-4.8H4.5V.5C4.5 3.4 2.4 5 0 6-2.4 5-4.5 3.4-4.5.5Z",
  star: STAR,
}

/** A cut stone in a thin setting. Its shape tells as much as its color. */
export function Gem({
  tone = "highlight",
  cut = "round",
  empty = false,
  className,
}: {
  tone?: Tone
  cut?: keyof typeof GEMS
  /** A setting without its stone. */
  empty?: boolean
  className?: string
}) {
  const id = useId()
  return (
    <svg
      aria-hidden
      viewBox="-7 -7 14 14"
      className={cn("size-3 shrink-0", TONES[tone], className)}
    >
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0.5" stopColor="var(--metal-lo)" stopOpacity="0" />
        <stop offset="0.5" stopColor="var(--metal-lo)" stopOpacity="0.45" />
      </linearGradient>
      <path
        d={GEMS[cut]}
        fill={empty ? "var(--metal-lo)" : "var(--tone)"}
        fillOpacity={empty ? 0.35 : 1}
        stroke="var(--metal)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {!empty && (
        <>
          <path d={GEMS[cut]} fill={`url(#${id})`} />
          <circle
            cx="-1.7"
            cy="-1.9"
            r="1"
            fill="var(--metal-hi)"
            opacity="0.9"
          />
        </>
      )}
    </svg>
  )
}

/** How precious something is, as stones in a row: more of them, and another color. */
export function Gems({
  count,
  of = count,
  tone,
  cut,
  className,
}: {
  count: number
  of?: number
  tone?: Tone
  cut?: keyof typeof GEMS
  className?: string
}) {
  return (
    <span aria-hidden className={cn("inline-flex gap-px", className)}>
      {Array.from({ length: of }, (_, index) => (
        <Gem key={index} tone={tone} cut={cut} empty={index >= count} />
      ))}
    </span>
  )
}
