"use client"

import {
  SkipBackIcon,
  SkipForwardIcon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"

import type { ALBUMS } from "./music-albums"
import { Cover } from "./music-covers"
import { PlayPause, Rail } from "./music-parts"

/** Minutes and seconds, as on the back of a sleeve. */
export function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

/** What is on, how far along it is, and the controls. */
export function MusicBar({
  album,
  track,
  position,
  playing,
  onPlay,
  onSkip,
  onSeek,
}: {
  album: (typeof ALBUMS)[number]
  track: number
  position: number
  playing: boolean
  onPlay: () => void
  onSkip: (by: 1 | -1) => void
  onSeek: (position: number) => void
}) {
  const [volume, setVolume] = useState(0.7)
  const [muted, setMuted] = useState(false)
  const { title, length } = album.tracks[track]
  const quiet = muted || volume === 0

  return (
    <section
      aria-label="Player"
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t bg-card px-3 py-2.5 text-card-foreground @3xl:col-span-2 @3xl:grid-cols-[13rem_auto_minmax(0,1fr)_9rem] @3xl:gap-x-6 @3xl:px-4 @3xl:py-3"
    >
      <div className="flex min-w-0 items-center gap-3">
        <Cover album={album} className="size-11 shrink-0 rounded-md" />
        <p className="min-w-0 text-sm">
          <span className="block truncate font-medium">{title}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {album.artist}
          </span>
        </p>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous track"
          onClick={() => onSkip(-1)}
          className="active:bg-accent-active motion-safe:active:[&_svg]:-translate-x-0.5"
        >
          <SkipBackIcon className="fill-current transition-transform ease-out" />
        </Button>
        <Button
          size="icon-lg"
          aria-label={playing ? "Pause" : "Play"}
          onClick={onPlay}
        >
          <PlayPause playing={playing} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next track"
          onClick={() => onSkip(1)}
          className="active:bg-accent-active motion-safe:active:[&_svg]:translate-x-0.5"
        >
          <SkipForwardIcon className="fill-current transition-transform ease-out" />
        </Button>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums @max-3xl:col-span-2">
        <span className="w-7 text-right">{clock(position)}</span>
        <Rail
          label="Position in the track"
          value={position}
          max={length}
          step={1}
          format={{ style: "unit", unit: "second", unitDisplay: "long" }}
          onChange={onSeek}
          className="flex-1"
        />
        <span className="w-7">{clock(length)}</span>
      </div>

      <div className="flex items-center gap-1 @max-3xl:hidden">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Mute"
          aria-pressed={quiet}
          onClick={() => {
            // Unmuting at zero would change nothing, so bring some sound back.
            if (volume === 0) setVolume(0.5)
            setMuted(!quiet)
          }}
          className="active:bg-accent-active"
        >
          {quiet ? <VolumeXIcon /> : <Volume2Icon />}
        </Button>
        <Rail
          label="Volume"
          value={quiet ? 0 : volume}
          max={1}
          step={0.01}
          format={{ style: "percent" }}
          onChange={(next) => {
            setVolume(next)
            setMuted(false)
          }}
          className="flex-1"
        />
      </div>
    </section>
  )
}
