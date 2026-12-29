"use client"

import { Undo2Icon } from "lucide-react"

import { ThemeMark } from "@/components/theme-mark"
import { Button } from "@/components/ui/button"
import { markTokens } from "@/lib/mark-tokens"
import { DEFAULT_QUERY, DEFAULT_THEME } from "@/lib/site-theme"
import {
  applyTheme,
  originOf,
  useSiteQuery,
  useSiteTheme,
} from "@/lib/theme-store"

/** The presets by theme query, to recognize one when the page wears it. */
export type PresetIndex = Record<string, { name: string; slug: string }>

/** Names the theme on screen: the preset if it is one, otherwise its color. */
export function NowWearing({ presets }: { presets: PresetIndex }) {
  const { color } = useSiteTheme()
  const query = useSiteQuery()
  return (
    <strong className="text-foreground">{presets[query]?.name ?? color}</strong>
  )
}

/** Leads back to our own look, while the page wears another one. */
export function ResetTheme() {
  if (useSiteQuery() === DEFAULT_QUERY) return null
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label="Go back to the DesignRift theme"
      className="text-muted-foreground"
      onClick={({ currentTarget }) =>
        applyTheme(DEFAULT_THEME, originOf(currentTarget))
      }
    >
      <Undo2Icon data-icon="inline-start" />
      Reset
    </Button>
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
