import { cn } from "@/lib/utils"

import type { Ability } from "./game-modern-data"

/** Icons in two tones of the color around them: a pale body and sharp edges on it. */
function Glyph({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={cn("size-5 fill-current", className)}
    >
      {children}
    </svg>
  )
}

const PALE = 0.32

/** What Q, E and F do, and the big one on X. */
export function AbilityIcon({
  name,
  className,
}: {
  name: Ability | "nova"
  className?: string
}) {
  return (
    <Glyph className={className}>
      {name === "pulse" && (
        <>
          <path
            opacity={PALE}
            d="M12 3a9 9 0 0 1 9 9h-3a6 6 0 0 0-6-6V3ZM3 12a9 9 0 0 0 9 9v-3a6 6 0 0 1-6-6H3Z"
          />
          <path d="M12 0.5A11.5 11.5 0 0 1 23.5 12h-1.6A9.9 9.9 0 0 0 12 2.1V0.5ZM0.5 12A11.5 11.5 0 0 0 12 23.5v-1.6A9.9 9.9 0 0 1 2.1 12H0.5Z" />
          <path d="m12 8 4 4-4 4-4-4 4-4Z" />
        </>
      )}
      {name === "patch" && (
        <>
          <path
            opacity={PALE}
            d="M12 2 20.5 5v7c0 4.6-3.4 8.3-8.5 10C6.9 20.3 3.500 16.600 3.500 12V5L12 2Z"
          />
          <path d="M12 2 20.5 5v7c0 4.6-3.4 8.3-8.500 10v-1.800c4-1.500 6.800-4.400 6.800-8.200V6.200L12 3.800V2Z" />
          <path d="M10.800 7.500h2.400v3.300h3.300v2.400h-3.300v3.300h-2.400v-3.300H7.500v-2.400h3.300V7.500Z" />
        </>
      )}
      {name === "arc" && (
        <>
          <path
            opacity={PALE}
            d="M3 4.500 9.500 3l3 6.500L19 8l2 12.500-6.500-7.500-6 1.500L3 4.500Z"
          />
          <path d="M13.500 1 6 13h4.800L8.500 23 18 10.500h-4.900L13.500 1Z" />
        </>
      )}
      {name === "nova" && (
        <>
          <path
            opacity={PALE}
            d="M12 1.500 14.200 8 21 5.500 16.800 11.300 22.500 15l-7 .600L16 22.500l-4-5.700-4 5.700.500-6.900-7-.600L7.200 11.300 3 5.500 9.800 8 12 1.500Z"
          />
          <path d="m12 6.500 5.500 5.500-5.500 5.500L6.500 12 12 6.500Zm0 3.300L9.800 12l2.200 2.200 2.200-2.200L12 9.800Z" />
        </>
      )}
    </Glyph>
  )
}

const FOE_SHAPES = {
  /** A wasp from the front: two blades that hang. */
  alpha: (
    <>
      <path
        opacity={PALE}
        d="M12 8.500 23 15.500l-1 2L12 13 2 17.500l-1-2L12 8.500Z"
      />
      <path d="M12 6.500 15 10l-3 5-3-5 3-3.500Z" />
    </>
  ),
  /** An eye in a ring behind three shields. */
  bravo: (
    <>
      <path
        opacity={PALE}
        d="M12 1.500a10.500 10.500 0 0 1 9.100 5.300l-2.600 1.500A7.500 7.500 0 0 0 12 4.500a7.500 7.500 0 0 0-6.500 3.800L2.900 6.800A10.500 10.500 0 0 1 12 1.500ZM2 14.500h3a7.500 7.500 0 0 0 5.500 5.300v3A10.500 10.500 0 0 1 2 14.500Zm20 0a10.500 10.500 0 0 1-8.500 8.300v-3a7.500 7.500 0 0 0 5.500-5.300h3Z"
      />
      <circle cx="12" cy="12" r="4.200" />
    </>
  ),
  /** A needle between two brackets. */
  charlie: (
    <>
      <path
        opacity={PALE}
        d="M6 4.500C3.500 9 3.500 15 6 19.500L4.300 20.500C1.200 15.500 1.200 8.500 4.300 3.500L6 4.500Zm12 0 1.700-1c3.100 5 3.100 12 0 17l-1.700-1c2.500-4.500 2.500-10.500 0-15Z"
      />
      <path d="M12 0.500 14.500 10 12 23.500 9.500 10 12 0.500Z" />
    </>
  ),
}

export function FoeIcon({
  name,
  className,
}: {
  name: keyof typeof FOE_SHAPES
  className?: string
}) {
  return <Glyph className={className}>{FOE_SHAPES[name]}</Glyph>
}

/** The relay: a mast in a ring. */
export function RelayIcon({ className }: { className?: string }) {
  return (
    <Glyph className={className}>
      <path
        opacity={PALE}
        d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 2.500a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15Z"
      />
      <path d="M10.800 5h2.400l1.800 13h-6l1.800-13Z" />
    </Glyph>
  )
}
