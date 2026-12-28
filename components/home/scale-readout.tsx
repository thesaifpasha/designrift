"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

import { CopyButton } from "@/components/copy-button"
import { useSiteQuery } from "@/lib/theme-store"
import { cn } from "@/lib/utils"

import { SCALE, type Step } from "./scale-parts"

/** Spells out what is on show, in a row that never changes its height. */
export function Readout({
  steps,
  announce,
}: {
  steps: Step[]
  announce: boolean
}) {
  const hexes = useHexes()
  const jobs = SCALE.filter(({ step }) => steps.includes(step))
  const paired = jobs.length > 1

  return (
    <div
      className={cn("mb-3 grid h-16 gap-4 lg:mb-4", paired && "grid-cols-2")}
    >
      {jobs.map(({ step, job, code }, i) => {
        const hex = hexes[step] ?? ""
        return (
          <div key={i} className="flex min-w-0 items-center gap-3 lg:gap-5">
            <span
              className={cn(
                "leading-none font-semibold tracking-tighter tabular-nums",
                paired
                  ? "text-3xl lg:text-6xl"
                  : "w-[1.15em] text-5xl lg:text-6xl"
              )}
            >
              {step}
            </span>
            <div
              className={cn(
                "flex min-w-0 flex-1",
                paired
                  ? "flex-col items-start"
                  : "items-center justify-between gap-3"
              )}
            >
              <span
                className={cn(
                  "leading-tight font-semibold tracking-tight",
                  paired ? "text-sm lg:text-xl" : "text-lg lg:text-3xl"
                )}
              >
                {job}
              </span>
              <span
                className={cn(
                  "flex shrink-0 font-mono text-xs lg:items-center lg:gap-2 lg:text-sm",
                  !paired && "max-lg:flex-col max-lg:items-end"
                )}
              >
                <span
                  className={cn(
                    "text-muted-foreground",
                    paired && "max-lg:hidden"
                  )}
                >
                  {code}
                </span>
                {/* A new color starts without the check mark of the last one. */}
                <CopyButton
                  key={hex}
                  value={hex}
                  size="sm"
                  aria-label={`Copy ${hex}`}
                  className={cn(
                    "font-mono text-xs lg:text-sm",
                    paired ? "max-lg:-ml-2.5" : "-mr-2.5"
                  )}
                >
                  <span className="min-w-[7ch] text-left">{hex}</span>
                </CopyButton>
              </span>
            </div>
          </div>
        )
      })}
      <p aria-live="polite" className="sr-only">
        {announce &&
          jobs
            .map(
              ({ step, job, code }) =>
                `Step ${step}: ${job}. ${code}, ${hexes[step]}.`
            )
            .join(" ")}
      </p>
    </div>
  )
}

/** The hex value of every step in the theme and mode on screen. */
function useHexes() {
  const query = useSiteQuery()
  const { resolvedTheme } = useTheme()
  const [hexes, setHexes] = useState<Partial<Record<Step, string>>>({})

  useEffect(() => {
    // Both the theme and the mode reach the page right after React hears of them.
    const frame = requestAnimationFrame(() => {
      const styles = getComputedStyle(document.documentElement)
      setHexes(
        Object.fromEntries(
          SCALE.map(({ step }) => [
            step,
            styles.getPropertyValue(`--primary-${step}`).trim(),
          ])
        )
      )
    })
    return () => cancelAnimationFrame(frame)
  }, [query, resolvedTheme])

  return hexes
}
