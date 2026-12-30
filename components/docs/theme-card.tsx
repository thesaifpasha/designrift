"use client"

import { ShuffleIcon, SlidersHorizontalIcon } from "lucide-react"
import Link from "next/link"

import { SiteMark } from "@/components/home/now-wearing"
import { ModeToggle } from "@/components/site/mode-toggle"
import { Button } from "@/components/ui/button"
import {
  applyRandomPreset,
  originOf,
  useSiteQuery,
  useSiteTheme,
} from "@/lib/theme-store"

const STEPS = [
  "bg-primary-1",
  "bg-primary-2",
  "bg-primary-3",
  "bg-primary-4",
  "bg-primary-5",
  "bg-primary-6",
  "bg-primary-7",
  "bg-primary-8",
  "bg-primary-9",
  "bg-primary-10",
  "bg-primary-11",
  "bg-primary-12",
]

/** The foot of the sidebar: the color these docs wear, its 12 steps, and another one. */
export function DocsThemeCard() {
  const { color } = useSiteTheme()
  const query = useSiteQuery()
  return (
    <section
      aria-label="The colors of this page"
      className="overflow-hidden rounded-lg border bg-card text-card-foreground"
    >
      <Link
        href="/docs/scales"
        aria-label="The 12 steps of this color"
        className="flex h-8 outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {STEPS.map((step) => (
          <span key={step} className={`${step} flex-1`} />
        ))}
      </Link>
      <div className="flex items-center border-t p-1.5 pl-3">
        <SiteMark className="size-4.5 shrink-0" />
        <span className="ml-2 min-w-0 flex-1 truncate font-mono text-xs">
          {color}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Try other colors"
          onClick={({ currentTarget }) =>
            applyRandomPreset(originOf(currentTarget))
          }
        >
          <ShuffleIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Edit these colors"
          render={<Link href={`/editor?${query}`} />}
        >
          <SlidersHorizontalIcon />
        </Button>
        <ModeToggle />
      </div>
    </section>
  )
}
