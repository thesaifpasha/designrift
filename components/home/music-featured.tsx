"use client"

import { Button } from "@/components/ui/button"

import type { ALBUMS } from "./music-albums"
import { Cover } from "./music-covers"
import { LikeButton, PlayPause } from "./music-parts"

/** The record that is on, on the loudest color the theme has. */
export function MusicFeatured({
  album,
  playing,
  liked,
  onPlay,
  onLike,
}: {
  album: (typeof ALBUMS)[number]
  playing: boolean
  liked: boolean
  onPlay: () => void
  onLike: () => void
}) {
  return (
    <section
      aria-label="Now playing"
      className="@container-size/featured relative isolate min-h-44 overflow-hidden rounded-xl bg-primary text-primary-foreground"
    >
      {/* The cut has the angle of our logo: 40 degrees, whatever the height. */}
      <div
        key={album.title}
        className="absolute inset-y-0 right-0 -z-10 w-[60%] transition-[translate,opacity] duration-300 ease-out [clip-path:polygon(0_0,100%_0,100%_100%,83.91cqh_100%)] @md/featured:w-[70%] starting:opacity-0 motion-safe:starting:translate-x-8"
      >
        <Cover album={album} className="size-full" />
      </div>
      <div className="flex h-full flex-col items-start justify-end gap-3 p-4 @xl/featured:p-5">
        <div>
          <h4 className="max-w-38 text-3xl leading-[0.95] font-semibold tracking-tighter text-balance @md/featured:max-w-48 @md/featured:text-4xl @xl/featured:text-5xl">
            {album.title}
          </h4>
          <p className="mt-2 text-sm">
            {album.artist}, {album.year}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {/* One width for both words, or the heart would jump. */}
          <Button
            variant="secondary"
            onClick={onPlay}
            className="w-21 justify-start"
          >
            <PlayPause playing={playing} />
            {playing ? "Pause" : "Play"}
          </Button>
          <LikeButton
            title={album.title}
            liked={liked}
            onToggle={onLike}
            className="hover:bg-primary-hover hover:text-primary-foreground active:bg-primary-active dark:hover:bg-primary-hover"
          />
        </div>
      </div>
    </section>
  )
}
