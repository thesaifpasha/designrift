"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useRef } from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { markTokens } from "@/lib/mark-tokens"
import { applyTheme, useSiteQuery, useSiteTheme } from "@/lib/theme-store"

const ClosingPicker = dynamic(() =>
  import("./closing-picker").then((module) => module.ClosingPicker)
)

/** The last word: pick your own color and take it to the editor. */
export function Closing() {
  const theme = useSiteTheme()
  const query = useSiteQuery()
  const [, second] = markTokens(theme)
  const frame = useRef(0)

  return (
    <section
      id="closing"
      className="cut-frame mt-12 h-[34rem] text-primary-foreground sm:h-[max(40rem,50vw)] sm:max-h-[64rem]"
    >
      {/* The two pieces of the logo's square, at the size of the page. */}
      <div aria-hidden className="cut-side cut-left bg-primary [--cut:76%]" />
      <div aria-hidden className="cut-side cut-right [--cut:76%]">
        {/* The logo keeps its gradient for one piece, and so does the page. */}
        <div
          style={{ "--second": `var(--${second})` } as React.CSSProperties}
          className="shades"
        />
      </div>
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col items-start justify-end gap-10 px-5 pb-16 sm:px-8 sm:pb-20">
        <h2 className="max-w-[10ch] headline text-shout">
          Now try your color.
        </h2>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Popover>
            <PopoverTrigger
              aria-label={`Your color, ${theme.color}`}
              className="flex h-13 press items-center gap-3 rounded-md bg-primary-foreground px-4 font-mono text-base text-(color:--primary) tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-primary-foreground/50"
            >
              <span
                style={{ backgroundColor: theme.color }}
                className="size-6 rounded-sm ring-1 ring-current/25"
              />
              {theme.color}
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="start"
              sideOffset={12}
              className="w-[min(20rem,calc(100vw-2.5rem))] rounded-xl"
            >
              <ClosingPicker
                color={theme.color}
                onChange={(color) => {
                  // Pointers report faster than the screen refreshes.
                  cancelAnimationFrame(frame.current)
                  frame.current = requestAnimationFrame(() =>
                    applyTheme({ ...theme, color })
                  )
                }}
              />
            </PopoverContent>
          </Popover>
          <Button
            variant="secondary"
            className="h-13 px-6 text-base"
            render={<Link href={`/editor?${query}`} />}
          >
            Finish it in the editor
          </Button>
        </div>
      </div>
    </section>
  )
}
