import { useId } from "react"

import { cn } from "@/lib/utils"

import { MetalGradient, STAR, TONES, type Tone } from "./game-fantasy-jewels"

/**
 * An engraved medal. Its children are drawn in a box from -12 to 12 around its
 * middle with `stroke="currentColor"` or `fill="currentColor"`, and appear cut
 * into the metal.
 */
export function Medallion({
  tone = "highlight",
  dim = false,
  className,
  children,
}: {
  tone?: Tone
  /** Spent, locked or out of reach. */
  dim?: boolean
  className?: string
  children?: React.ReactNode
}) {
  const id = useId()
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 64"
      fill="none"
      className={cn("size-14 shrink-0", TONES[tone], className)}
    >
      <defs>
        <MetalGradient id={`${id}m`} />
        <radialGradient id={`${id}f`} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="var(--secondary)" />
          <stop offset="1" stopColor="var(--card)" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill="var(--metal-lo)" />
      <circle
        cx="32"
        cy="32"
        r="29"
        stroke={`url(#${id}m)`}
        strokeWidth="3.5"
      />
      <circle cx="32" cy="32" r="24.5" fill={`url(#${id}f)`} />
      <circle
        cx="32"
        cy="32"
        r="25.4"
        stroke="var(--metal)"
        strokeWidth="1.8"
        strokeDasharray="0.9 5.75"
        opacity="0.9"
      />
      <circle
        cx="32"
        cy="32"
        r="22"
        stroke="var(--tone)"
        strokeWidth="0.8"
        opacity={dim ? 0.3 : 0.9}
      />
      <path
        d="M9.5 21A25 25 0 0 1 24 8.3"
        stroke="var(--metal-hi)"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.9"
      />
      <g
        transform="translate(32 32) scale(1.6)"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.4"
        opacity={dim ? 0.45 : 1}
      >
        <g transform="translate(0.4 0.6)" color="var(--metal-lo)">
          {children}
        </g>
        <g color={dim ? "var(--metal)" : "var(--tone)"}>{children}</g>
      </g>
    </svg>
  )
}

/**
 * The disc behind a head, as Mucha put one behind his Zodiac: two rings, and
 * between them a star for each of the twelve signs.
 */
export function Halo({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg
      aria-hidden
      viewBox="-50 -50 100 100"
      fill="none"
      className={cn("pointer-events-none", className)}
    >
      <defs>
        <MetalGradient id={id} />
      </defs>
      <circle r="48.5" stroke={`url(#${id})`} strokeWidth="2.2" />
      <circle r="38.5" stroke={`url(#${id})`} strokeWidth="1.4" />
      <circle r="36" stroke="var(--metal)" strokeWidth="0.5" opacity="0.7" />
      <circle
        r="43.5"
        stroke="var(--metal)"
        strokeWidth="6"
        strokeDasharray="0.6 22.177"
        strokeDashoffset="11.4"
        opacity="0.8"
      />
      {Array.from({ length: 12 }, (_, index) => (
        <path
          key={index}
          d={STAR}
          fill={
            index % 3 === 0 ? "var(--tone,var(--highlight))" : "var(--metal-hi)"
          }
          transform={`rotate(${index * 30}) translate(0 -43.5) scale(${index % 3 === 0 ? 0.62 : 0.4})`}
        />
      ))}
    </svg>
  )
}
