"use client"

import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"
import { useRef, useState } from "react"
import { flushSync } from "react-dom"

import { useReducedMotion } from "@/components/demos/use-reduced-motion"
import { REELS } from "@/components/graphics/film/reels"
import { FilmScreen, useFilm } from "@/components/graphics/film/screen"
import { Button } from "@/components/ui/button"
import type { Swatch } from "@/lib/swatch"
import { cn } from "@/lib/utils"

import { PresetChip } from "./preset-rows"
import { WhenNear } from "./when-near"

/** One theme in nine techniques, and other themes to put on. */
export function FilmWall({ themes }: { themes: Swatch[] }) {
  return (
    <div className="mx-auto max-w-[104rem] px-3 sm:px-5">
      <WhenNear className="aspect-[1/1.62] sm:aspect-[16/6.97]">
        <Screens />
      </WhenNear>
      <div
        role="group"
        aria-label="Wear another theme"
        className="mt-5 flex flex-wrap justify-center gap-2"
      >
        {themes.map((swatch) => (
          <PresetChip
            key={swatch.name}
            swatch={swatch}
            className="max-sm:nth-[n+5]:hidden"
          />
        ))}
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-2 sm:px-3">
        <p className="max-w-xl text-pretty text-muted-foreground">
          Your own work can do the same. Drop a photo, an SVG or a Lottie file
          in the editor and take it home in your colors.{" "}
          <Link
            href="/docs/graphics"
            className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-current"
          >
            See how
          </Link>
        </p>
        <div className="flex flex-wrap gap-2">
          <Button render={<Link href="/editor#graphics" />}>
            Try your own artwork
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <Button variant="secondary" render={<Link href="/editor#video" />}>
            Open the films
          </Button>
          <Button variant="secondary" render={<Link href="/editor#game" />}>
            Play the games
          </Button>
        </div>
      </div>
    </div>
  )
}

/** The large place first, then around it: down the left, below, and up the right. */
const PLACES = [
  "max-sm:order-first max-sm:col-span-2 max-sm:aspect-video sm:col-span-2 sm:col-start-2 sm:row-span-2 sm:row-start-1",
  "sm:col-start-1 sm:row-start-1",
  "sm:col-start-1 sm:row-start-2",
  "sm:col-start-1 sm:row-start-3",
  "sm:col-start-2 sm:row-start-3",
  "sm:col-start-3 sm:row-start-3",
  "sm:col-start-4 sm:row-start-3",
  "sm:col-start-4 sm:row-start-2",
  "sm:col-start-4 sm:row-start-1",
]

/** Press a small screen, and it changes places with the large one. */
function Screens() {
  const reduced = useReducedMotion()
  const [order, setOrder] = useState(() => REELS.map(({ slug }) => slug))
  const tiles = useRef(new Map<string, HTMLElement>())

  const enlarge = (slug: string) => {
    const [large, ...rest] = order
    const moved = [large, slug].map((name) => tiles.current.get(name)!)
    const before = moved.map((tile) => tile.getBoundingClientRect())
    flushSync(() =>
      setOrder([slug, ...rest.map((name) => (name === slug ? large : name))])
    )
    if (reduced) return
    moved.forEach((tile, index) => {
      const [from, to] = [before[index], tile.getBoundingClientRect()]
      const start = `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width}, ${from.height / to.height})`
      tile.animate(
        [
          { zIndex: index + 1, transformOrigin: "0 0", transform: start },
          { zIndex: index + 1, transformOrigin: "0 0", transform: "none" },
        ],
        { duration: 450, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
      )
    })
  }

  return (
    <fieldset className="grid size-full min-w-0 grid-cols-2 gap-2 max-sm:grid-rows-[auto_repeat(4,minmax(0,1fr))] sm:grid-flow-col sm:grid-cols-4 sm:grid-rows-3 sm:gap-3">
      <legend className="sr-only">Technique on the large screen</legend>
      {REELS.map(({ slug, name }) => {
        const place = order.indexOf(slug)
        return (
          <label
            key={slug}
            ref={(tile) => {
              if (tile) tiles.current.set(slug, tile)
              else tiles.current.delete(slug)
            }}
            className={cn(
              "relative min-h-0 cursor-pointer overflow-hidden rounded-lg border bg-muted hover:border-foreground has-checked:cursor-default has-checked:rounded-xl has-checked:border-border has-focus-visible:ring-3 has-focus-visible:ring-ring",
              PLACES[place]
            )}
          >
            <input
              type="radio"
              name="wall-technique"
              value={slug}
              checked={place === 0}
              onChange={() => enlarge(slug)}
              className="sr-only"
            />
            <Film slug={slug} />
            <span className="absolute bottom-2 left-2 rounded-md bg-popover px-2 py-1 text-xs font-medium text-popover-foreground">
              {name}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}

function Film({ slug }: { slug: string }) {
  return (
    <FilmScreen
      projector={useFilm(slug)}
      className="absolute inset-0 size-full"
    />
  )
}
