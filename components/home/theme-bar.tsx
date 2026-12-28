"use client"

import {
  ArrowRightIcon,
  ChevronUpIcon,
  DownloadIcon,
  ShuffleIcon,
  SlidersHorizontalIcon,
} from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { CopyButton } from "@/components/copy-button"
import { Glass } from "@/components/site/glass"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { THEME_FILE, installCommand } from "@/lib/commands"
import type { Swatch } from "@/lib/swatch"
import { applyRandomPreset, originOf, useSiteQuery } from "@/lib/theme-store"
import { useOnScroll } from "@/lib/use-on-scroll"
import { cn } from "@/lib/utils"

import { NowWearing, SiteMark, type PresetIndex } from "./now-wearing"
import { PresetChip } from "./preset-rows"

/**
 * Comes up once the presets at the top are out of reach, so a visitor can go on
 * trying themes anywhere on the page and take the current one home.
 */
export function ThemeBar({
  presets,
  popular,
}: {
  presets: PresetIndex
  popular: Swatch[]
}) {
  const query = useSiteQuery()
  const shown = useOnScroll(isNeeded)
  const [picking, setPicking] = useState(false)
  return (
    <aside
      aria-label="The theme of this page"
      inert={!shown}
      className={cn(
        "fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit max-w-[calc(100vw-1.5rem)] items-center gap-1 p-1.5 transition-[translate,opacity,visibility] motion-reduce:translate-y-0",
        shown
          ? "duration-500 ease-drawer"
          : "invisible translate-y-[calc(100%+1.5rem)] opacity-0 duration-250 ease-out"
      )}
    >
      <Glass className="-z-10" />
      <Popover open={picking && shown} onOpenChange={setPicking}>
        <PopoverTrigger
          render={
            <Button variant="ghost" size="lg" className="min-w-0 pr-2 pl-2.5" />
          }
        >
          <SiteMark className="size-5" />
          <span className="ml-1 min-w-0 truncate max-sm:max-w-24">
            <NowWearing presets={presets} />
          </span>
          <ChevronUpIcon
            data-icon="inline-end"
            className={cn(
              "transition-transform duration-200 ease-out",
              picking && "rotate-180"
            )}
          />
        </PopoverTrigger>
        <PopoverContent
          side="top"
          align="start"
          sideOffset={14}
          aria-label="Popular presets"
          className="max-h-[min(26rem,60vh)] w-[min(40rem,calc(100vw-1.5rem))] flex-row flex-wrap gap-2 overflow-y-auto overscroll-contain rounded-xl p-3"
        >
          {popular.map((swatch) => (
            <PresetChip key={swatch.name} swatch={swatch} />
          ))}
          <Button
            variant="ghost"
            className="h-11"
            render={<Link href="/editor#presets" prefetch={false} />}
          >
            All presets
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </PopoverContent>
      </Popover>
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label="Try a random theme"
        onClick={({ currentTarget }) =>
          applyRandomPreset(originOf(currentTarget))
        }
      >
        <ShuffleIcon />
      </Button>
      <span aria-hidden className="mx-1 h-6 w-px bg-foreground/15" />
      <CopyButton
        variant="default"
        size="lg"
        value={installCommand(query, presets[query]?.slug)}
      >
        <span className="max-sm:sr-only">Copy command</span>
        <span className="sm:hidden" aria-hidden>
          Copy
        </span>
      </CopyButton>
      <Button
        variant="ghost"
        size="lg"
        aria-label="Download the theme file"
        className="max-sm:hidden"
        render={<a href={`/api/theme.css?${query}`} download={THEME_FILE} />}
      >
        <DownloadIcon data-icon="inline-start" />
        Theme file
      </Button>
      <Button
        variant="ghost"
        size="lg"
        aria-label="Edit this theme"
        render={<Link href={`/editor?${query}`} prefetch={false} />}
      >
        <SlidersHorizontalIcon data-icon="inline-start" />
        <span className="max-sm:sr-only">Edit</span>
      </Button>
    </aside>
  )
}

/**
 * Once the presets have left at the top. Never on top of the agent section,
 * which has themes of its own, nor of the closing section and the footer, which
 * offer the same things.
 */
function isNeeded(): boolean {
  const place = (id: string) =>
    document.getElementById(id)?.getBoundingClientRect()
  const [presets, agents, closing] = [
    place("popular-presets"),
    place("agents"),
    place("closing"),
  ]
  if (!presets || !agents || !closing) return false
  const overAgents =
    agents.top < innerHeight - 160 && agents.bottom > innerHeight / 2
  const atTheEnd = closing.top < innerHeight - 40
  return presets.bottom < 0 && !overAgents && !atTheEnd
}
