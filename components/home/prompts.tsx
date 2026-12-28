"use client"

import { Marquee } from "@/components/marquee"
import { ThemeMark } from "@/components/theme-mark"
import type { Swatch } from "@/lib/swatch"
import { applyTheme, originOf } from "@/lib/theme-store"

import { SWATCH_COLORS } from "./preset-rows"

export interface Prompt {
  text: string
  swatch: Swatch
}

/** Requests a person might make, each on the theme it gets. */
export function PromptWall({ rows }: { rows: Prompt[][] }) {
  return (
    <div className="grid gap-1">
      {rows.map((prompts, row) => (
        <Marquee
          key={row}
          items={prompts}
          seconds={prompts.length * 11}
          reverse={row % 2 === 1}
          className="py-1"
          render={({ text, swatch }, copy) => (
            <button
              type="button"
              tabIndex={copy ? -1 : undefined}
              onClick={({ currentTarget }) =>
                applyTheme(swatch.spec, originOf(currentTarget))
              }
              style={swatch.style}
              className="group/prompt flex h-56 w-72 shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-(--swatch-line) bg-(--swatch) text-left text-(--swatch-text) transition-[translate,scale] duration-200 ease-out outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-[0.985] active:duration-100 motion-safe:hover:-translate-y-1 motion-safe:active:translate-y-0 sm:w-80"
            >
              <span className="p-5 text-xl leading-snug font-medium text-pretty">
                {text}
              </span>
              <span className="flex items-end justify-between p-5">
                <span className="text-sm leading-none">{swatch.name}</span>
                <ThemeMark
                  colors={SWATCH_COLORS}
                  className="size-16 origin-bottom-right transition-[scale] duration-300 ease-out motion-safe:group-hover/prompt:scale-115"
                />
              </span>
            </button>
          )}
        />
      ))}
    </div>
  )
}
