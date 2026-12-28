"use client"

import { useEffect, useEffectEvent, useState } from "react"

import { cn } from "@/lib/utils"

import { ALBUMS } from "./music-albums"
import { MusicBar, clock } from "./music-bar"
import { Cover } from "./music-covers"
import { MusicFeatured } from "./music-featured"
import { Equalizer, PlayPause } from "./music-parts"
import { MusicSidebar, SHELVES } from "./music-sidebar"

type AlbumEntry = (typeof ALBUMS)[number]

/** What is on. The record you pick is the one that plays. */
interface NowPlaying {
  album: AlbumEntry
  track: number
  /** Seconds into the track. */
  position: number
}

const shelved = (shelf: string, liked: string[]): AlbumEntry[] =>
  shelf === SHELVES[0]
    ? [...ALBUMS]
    : ALBUMS.filter((album) =>
        shelf === "Liked" ? liked.includes(album.title) : album.shelf === shelf
      )

/** Overtone, a small music app. It knows nothing about themes, only classes. */
export function MusicPlayer({
  awake,
  mode,
  onMode,
}: {
  /** False while nobody can see it, which stops the clock. */
  awake: boolean
  mode: "light" | "dark"
  onMode: () => void
}) {
  const [now, setNow] = useState<NowPlaying>({
    album: ALBUMS[0],
    track: 1,
    position: 64,
  })
  const [playing, setPlaying] = useState(true)
  const [liked, setLiked] = useState<string[]>(["Half Past", "Corner Shop"])
  const [shelf, setShelf] = useState(SHELVES[0])
  const { album, track, position } = now
  const albums = shelved(shelf, liked)

  const skip = (by: 1 | -1) => {
    const { length } = album.tracks
    setNow({ album, track: (track + by + length) % length, position: 0 })
  }
  const tick = useEffectEvent(() => {
    if (position + 1 < album.tracks[track].length)
      setNow({ ...now, position: position + 1 })
    else skip(1)
  })
  useEffect(() => {
    if (!playing || !awake) return
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
    // A new track starts on a full second.
  }, [playing, awake, album, track])

  /** Pressing what is already on pauses it. */
  const play = (next: AlbumEntry, at: number) => {
    if (next === album && at === track) return setPlaying(!playing)
    setNow({ album: next, track: at, position: 0 })
    setPlaying(true)
  }

  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] bg-background text-foreground @3xl:grid-cols-[12rem_minmax(0,1fr)] @3xl:grid-rows-[minmax(0,1fr)_auto]">
      <MusicSidebar
        shelf={shelf}
        counts={SHELVES.map((name) => shelved(name, liked).length)}
        onShelf={setShelf}
        mode={mode}
        onMode={onMode}
      />

      <div className="flex min-h-0 flex-col gap-3 p-3 @3xl:p-4">
        <div className="contents @xl:grid @xl:flex-1 @xl:grid-cols-[minmax(0,1fr)_15.5rem] @xl:gap-3">
          <MusicFeatured
            album={album}
            playing={playing}
            liked={liked.includes(album.title)}
            onPlay={() => setPlaying(!playing)}
            onLike={() =>
              setLiked(
                liked.includes(album.title)
                  ? liked.filter((title) => title !== album.title)
                  : [...liked, album.title]
              )
            }
          />
          <ol className="flex flex-col rounded-xl border bg-card p-1.5 text-card-foreground @max-xl:hidden">
            {album.tracks.map(({ title, length }, i) => (
              <li
                key={i}
                // Colors the parts, not the button. That one fades its color,
                // and a skip has to show at once.
                className={cn(
                  "flex-1",
                  i === track && "font-medium *:*:text-primary"
                )}
              >
                <button
                  type="button"
                  aria-current={i === track || undefined}
                  onClick={() => play(album, i)}
                  className="group/track grid h-full min-h-10 w-full press grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2.5 text-left text-sm outline-none [--press:0.985] hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-accent-active"
                >
                  <span className="grid place-items-center text-xs tabular-nums *:col-start-1 *:row-start-1">
                    <span className="transition-opacity group-hover/track:opacity-0">
                      {i === track ? <Equalizer playing={playing} /> : i + 1}
                    </span>
                    <span className="opacity-0 transition-opacity group-hover/track:opacity-100">
                      <PlayPause playing={playing && i === track} />
                    </span>
                  </span>
                  <span className="truncate">{title}</span>
                  <span className="text-xs tabular-nums">{clock(length)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <ul
          aria-label={shelf}
          className="grid aspect-[2/1] grid-cols-4 grid-rows-2 gap-2 @xl:gap-3"
        >
          {albums.map((entry) => {
            const current = entry === album
            const active = current && playing
            return (
              <li key={entry.title}>
                <button
                  type="button"
                  aria-label={`${active ? "Pause" : "Play"} ${entry.title} by ${entry.artist}`}
                  onClick={() => play(entry, current ? track : 0)}
                  className="group/cover relative block size-full press rounded-lg outline-none [--press:0.975] focus-visible:ring-3 focus-visible:ring-ring"
                >
                  <Cover
                    album={entry}
                    titled
                    className="size-full rounded-[inherit]"
                  />
                  <span
                    className={cn(
                      "absolute right-1 bottom-1 grid size-7 place-items-center rounded-md bg-background text-foreground transition-[translate,opacity] duration-200 ease-out *:col-start-1 *:row-start-1 @xl:right-2 @xl:bottom-2 @xl:size-9",
                      !current &&
                        "opacity-0 group-hover/cover:translate-y-0 group-hover/cover:opacity-100 motion-safe:translate-y-1.5"
                    )}
                  >
                    {/* Bars while it plays. Under a pointer, what a press does. */}
                    <span
                      className={cn(
                        "transition-opacity group-hover/cover:opacity-0",
                        !active && "opacity-0"
                      )}
                    >
                      <Equalizer playing={active} />
                    </span>
                    <span
                      className={cn(
                        "transition-opacity group-hover/cover:opacity-100",
                        active && "opacity-0"
                      )}
                    >
                      <PlayPause playing={active} />
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
          {albums.length === 0 && (
            <li className="col-span-4 row-span-2 grid place-items-center rounded-lg border border-dashed text-sm text-muted-foreground">
              Nothing liked yet. Press the heart on a record.
            </li>
          )}
        </ul>
      </div>

      <MusicBar
        album={album}
        track={track}
        position={position}
        playing={playing}
        onPlay={() => setPlaying(!playing)}
        onSkip={skip}
        onSeek={(next) => setNow({ ...now, position: next })}
      />
    </div>
  )
}
