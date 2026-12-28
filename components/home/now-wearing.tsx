"use client"

import { ThemeMark } from "@/components/theme-mark"
import { markTokens } from "@/lib/mark-tokens"
import { useSiteQuery, useSiteTheme } from "@/lib/theme-store"

/** The presets by theme query, to recognize one when the page wears it. */
export type PresetIndex = Record<string, { name: string; slug?: string }>

/** Names the theme on screen: the preset if it is one, otherwise its color. */
export function NowWearing({ presets }: { presets: PresetIndex }) {
  const { color } = useSiteTheme()
  const query = useSiteQuery()
  return (
    <strong className="text-foreground">{presets[query]?.name ?? color}</strong>
  )
}

/** The logo in the colors on screen. */
export function SiteMark({ className }: { className?: string }) {
  const [main, second, third] = markTokens(useSiteTheme())
  return (
    <ThemeMark
      colors={[`var(--${main})`, `var(--${second})`, `var(--${third})`]}
      className={className}
    />
  )
}
