"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"

/** The shapes of an app, small. Every color in them is a token. */
const SCREENS = [
  // A balance and a list.
  <>
    <rect x="5" y="6" width="38" height="16" rx="2" className="fill-primary" />
    <path
      d="M5 29h24M5 37h30M5 45h20M5 53h27"
      className="stroke-muted-foreground"
    />
    <path d="M37 29h6M39 37h4M37 45h6M39 53h4" className="stroke-foreground" />
  </>,
  // A chart.
  <>
    <path d="M5 8h18" className="stroke-foreground" />
    <rect x="5" y="15" width="38" height="27" rx="2" className="fill-card" />
    <path
      d="M11 38v-8M18 38v-14M25 38v-10M32 38v-17M39 38v-12"
      className="stroke-primary"
      strokeWidth="4"
    />
    <path d="M5 49h30M5 56h22" className="stroke-muted-foreground" />
  </>,
  // A form.
  <>
    <path d="M5 8h22" className="stroke-foreground" />
    <path
      d="M5.5 15.5h37v8h-37zM5.5 27.5h37v8h-37z"
      className="fill-card stroke-border"
      strokeWidth="1"
    />
    <rect x="5" y="48" width="38" height="9" rx="2" className="fill-primary" />
  </>,
  // A dialog.
  <>
    <path d="M5 8h14M5 56h26" className="stroke-border" />
    <rect x="5" y="17" width="38" height="31" rx="3" className="fill-card" />
    <path d="M10 24h16" className="stroke-foreground" />
    <path d="M10 30h26" className="stroke-muted-foreground" />
    <rect x="10" y="37" width="12" height="6" rx="1" className="fill-muted" />
    <rect x="25" y="37" width="13" height="6" rx="1" className="fill-primary" />
  </>,
  // A grid of cards.
  <>
    <path d="M5 8h16" className="stroke-foreground" />
    <path
      d="M5 15h17v18H5zM26 37h17v18H26z"
      className="fill-secondary stroke-none"
    />
    <path
      d="M26 15h17v18H26zM5 37h17v18H5z"
      className="fill-card stroke-none"
    />
    <circle cx="13.5" cy="24" r="4" className="fill-highlight" />
    <circle cx="34.5" cy="46" r="4" className="fill-primary" />
  </>,
]
const COUNT = 200

/**
 * Two hundred screens that change with one click, because all of them ask for
 * their colors by name. Only the variables on the frame are swapped.
 */
export function Rebrand({
  before,
  after,
}: {
  before: React.CSSProperties
  after: React.CSSProperties
}) {
  const [isNew, setNew] = useState(false)
  return (
    <figure>
      <figcaption className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground">
        <Button size="lg" onClick={() => setNew(!isNew)}>
          {isNew ? "Back to green" : `Rebrand all ${COUNT}`}
        </Button>
        <span className="max-w-xl min-w-0 flex-1 basis-64 text-pretty">
          Our own made-up screens, first in a green and then in the yellow and
          blue of the case study. The names stay, and what they point at
          changes.
        </span>
      </figcaption>
      <div
        style={isNew ? after : before}
        className="overflow-hidden rounded-2xl border bg-muted p-3 sm:p-5"
      >
        <div
          role="img"
          aria-label={`${COUNT} small app screens, ${isNew ? "yellow and blue" : "green"}`}
          className="grid grid-cols-10 gap-1 sm:grid-cols-20 sm:gap-2"
        >
          {Array.from({ length: COUNT }, (_, index) => (
            <svg
              key={index}
              viewBox="0 0 48 64"
              strokeWidth="2.5"
              className="w-full rounded-xs bg-background"
            >
              {/* Drawn once, in the first screens, and repeated from there. */}
              {index < SCREENS.length ? (
                <g id={`story-screen-${index}`}>{SCREENS[index]}</g>
              ) : (
                <use
                  href={`#story-screen-${(index * 7 + (index >> 3)) % SCREENS.length}`}
                />
              )}
            </svg>
          ))}
        </div>
      </div>
    </figure>
  )
}
