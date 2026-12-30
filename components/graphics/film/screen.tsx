"use client"

import { useEffect, useRef, useState } from "react"

import { useReducedMotion } from "@/components/demos/use-reduced-motion"
import { useColors } from "@/lib/use-colors"

import { sharpness, watchSharpness } from "./pace"
import { BLEND, Projector, readPalette, type Screen } from "./projector"
import type { Reel } from "./reel"
import { REELS, openReel } from "./reels"
import type { Palette } from "./stage"

/** Seconds after which another film may take over, once a scene has ended. */
const LONG_ENOUGH = 6

/** Enough for a sharp picture without drawing more than anybody can see. */
const MOST_PIXELS = 1920

/** A projector with the films that were opened for it. */
export function createCinema() {
  const known = new Map<string, Promise<Reel>>()
  return {
    projector: new Projector(),
    /** Coming back to a film doesn't open it again. */
    open(slug: string) {
      const opening = known.get(slug) ?? openReel(slug)
      known.set(slug, opening)
      return opening
    },
  }
}

/** Opens a film and shows it. The one before plays on until then. */
export function useReel(
  slug: string,
  shared?: ReturnType<typeof createCinema>
) {
  const [{ projector, open }] = useState(() => shared ?? createCinema())
  const [shown, setShown] = useState<{ slug: string; reel: Reel }>()

  useEffect(() => {
    let isWanted = true
    void open(slug).then((reel) => {
      if (!isWanted) return
      projector.show(reel)
      setShown({ slug, reel })
    })
    return () => {
      isWanted = false
    }
  }, [projector, open, slug])

  return { projector, reel: shown?.reel, isShown: shown?.slug === slug, open }
}

/** A film that plays by itself, or its best picture for those who want no motion. */
export function useFilm(slug: string) {
  const { projector, reel } = useReel(slug)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!reel) return
    if (reduced) projector.seek(reel.still)
    else projector.play()
    return () => projector.pause()
  }, [projector, reel, reduced])
  return projector
}

export type AllFilms = ReturnType<typeof useAllFilms>

/** All films in a row. Each one is ready before the last one ends. */
export function useAllFilms() {
  const [index, setIndex] = useState(0)
  const { projector, reel, isShown, open } = useReel(REELS[index].slug)
  const reduced = useReducedMotion()
  const [chosen, setPlaying] = useState<boolean>()
  const isPlaying = chosen ?? !reduced
  const turnTo = (next: number) =>
    setIndex((next + REELS.length) % REELS.length)

  useEffect(() => {
    if (isPlaying) projector.play()
    return () => projector.pause()
  }, [projector, isPlaying])
  useEffect(() => {
    if (reel && !isPlaying && reduced) projector.seek(reel.still)
  }, [projector, reel, isPlaying, reduced])

  // Where the film gives way to the next one.
  const end = reel ? endOf(reel) - BLEND : Infinity
  useEffect(() => {
    if (!isShown || !isPlaying) return
    const next = (index + 1) % REELS.length
    void open(REELS[next].slug)
    return projector.listen(() => {
      if (projector.time >= end) setIndex(next)
    })
  }, [projector, open, index, isShown, isPlaying, end])

  return {
    projector,
    index,
    turnTo,
    isPlaying,
    toggle: () => setPlaying(!isPlaying),
    /** How much of the film is over, from 0 to 1. */
    progress: () => (isShown ? Math.min(1, projector.time / end) : 0),
  }
}

/** The end of the first scene after which enough was seen. */
function endOf({ scenes }: Reel) {
  let end = 0
  for (const { length } of scenes) if (end < LONG_ENOUGH) end += length
  return end
}

/** A canvas that shows the film in the theme around it. */
export function FilmScreen({
  projector,
  className,
}: {
  projector: Projector
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const colors = useRef<Palette>(undefined)

  const around = useColors(ref)
  useEffect(() => {
    colors.current = readPalette(ref.current!)
    projector.refresh()
  }, [projector, around])

  useEffect(() => {
    const canvas = ref.current!
    const screen: Screen = {
      canvas,
      size: [0, 0],
      palette: () => colors.current!,
      visible: false,
    }
    const remove = projector.add(screen)
    const seen = new IntersectionObserver(([{ isIntersecting }]) => {
      screen.visible = isIntersecting
      if (isIntersecting) projector.refresh()
    })
    let box = { width: 0, height: 0 }
    const fit = () => {
      const { width, height } = box
      const most = MOST_PIXELS / Math.max(width, height, 1)
      const scale = Math.min(devicePixelRatio, most) * sharpness()
      screen.size = [Math.round(width * scale), Math.round(height * scale)]
      projector.refresh()
    }
    const sized = new ResizeObserver(([{ contentRect }]) => {
      box = contentRect
      fit()
    })
    const stopWatching = watchSharpness(fit)
    seen.observe(canvas)
    sized.observe(canvas)
    return () => {
      remove()
      stopWatching()
      seen.disconnect()
      sized.disconnect()
    }
  }, [projector])

  return <canvas ref={ref} aria-hidden className={className} />
}
