"use client"

import {
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  type LucideIcon,
} from "lucide-react"
import { useLayoutEffect, useRef } from "react"

import { REELS } from "@/components/graphics/film/reels"
import type { AllFilms } from "@/components/graphics/film/screen"
import { Button } from "@/components/ui/button"

/** Which film plays, how much of it is over, and the way to all others. */
export function FilmBar({ films }: { films: AllFilms }) {
  const { projector, index, turnTo, isPlaying, toggle, progress } = films
  const { name, credit } = REELS[index]
  const played = useRef<HTMLSpanElement>(null)

  // Sixty times a second, so past React.
  useLayoutEffect(() =>
    projector.listen(() => {
      played.current!.style.scale = `${progress()} 1`
    })
  )

  return (
    <div className="mx-auto mb-1 flex max-w-5xl items-center gap-x-2">
      <div role="group" aria-label="Playback" className="flex shrink-0">
        <Control
          label="Previous film"
          Icon={SkipBackIcon}
          onPress={() => turnTo(index - 1)}
        />
        <Control
          label={isPlaying ? "Pause" : "Play"}
          Icon={isPlaying ? PauseIcon : PlayIcon}
          onPress={toggle}
        />
        <Control
          label="Next film"
          Icon={SkipForwardIcon}
          onPress={() => turnTo(index + 1)}
        />
      </div>
      <p className="max-w-[28%] truncate text-xs font-medium md:hidden">
        {name}
        <span className="ml-2 font-normal text-muted-foreground">{credit}</span>
      </p>
      <fieldset className="flex min-w-0 flex-1">
        <legend className="sr-only">Film</legend>
        {REELS.map(({ slug, name }, place) => (
          <label
            key={slug}
            className="relative flex h-6 min-w-0 flex-1 cursor-pointer justify-center rounded-md px-1 pt-1.5 text-xs font-medium text-muted-foreground hover:text-foreground has-checked:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring md:h-9"
          >
            <input
              type="radio"
              name="hero-film"
              value={slug}
              aria-label={name}
              checked={place === index}
              onChange={() => turnTo(place)}
              className="sr-only"
            />
            <span aria-hidden className="truncate max-md:hidden">
              {name}
            </span>
            <span
              aria-hidden
              className="absolute inset-x-0.5 bottom-2.5 h-1 overflow-hidden rounded-full bg-border md:inset-x-1 md:bottom-1"
            >
              {place === index && (
                <span
                  ref={played}
                  style={{ scale: "0 1" }}
                  className="block size-full origin-left bg-primary"
                />
              )}
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  )
}

function Control({
  label,
  Icon,
  onPress,
}: {
  label: string
  Icon: LucideIcon
  onPress: () => void
}) {
  return (
    <Button variant="ghost" size="icon" aria-label={label} onClick={onPress}>
      <Icon className="fill-current" />
    </Button>
  )
}
