"use client"

import { DownloadIcon, PauseIcon, PlayIcon, SquareIcon } from "lucide-react"
import { useEffect, useId, useRef } from "react"

import {
  readPalette,
  type Projector,
} from "@/components/graphics/film/projector"
import { recordFilm } from "@/components/graphics/film/record"
import { REELS } from "@/components/graphics/film/reels"
import {
  FilmScreen,
  createCinema,
  useFilm,
  useReel,
} from "@/components/graphics/film/screen"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

import { PRIMARY } from "./parts"
import { useReducedMotion } from "./use-reduced-motion"
import { Timeline } from "./video-timeline"

const FORMATS: { name: string; size: [number, number] }[] = [
  { name: "Wide", size: [1920, 1080] },
  { name: "Square", size: [1080, 1080] },
  { name: "Tall", size: [1080, 1920] },
]

// Both halves of a comparison show the same film at the same moment.
const cinema = createCinema()
const useSlug = createSharedState(REELS[0].slug)
const usePlaying = createSharedState<boolean | undefined>(undefined)
const useFormat = createSharedState(FORMATS[0])
const useJob = createSharedState<AbortController | undefined>(undefined)

/** Films in many techniques. Change the theme and they play on in the new colors. */
export function VideoDemo() {
  const [slug, setSlug] = useSlug()
  const { projector, reel } = useReel(slug, cinema)
  const reduced = useReducedMotion()
  const [chosen, setPlaying] = usePlaying()
  const [format, setFormat] = useFormat()
  const playing = chosen ?? !reduced
  // Nothing else may touch the film while it is being recorded.
  const [job, setJob] = useJob()
  const isRecording = job !== undefined
  const toggle = () => setPlaying(!playing)

  useEffect(() => {
    if (playing) projector.play()
    else projector.pause()
  }, [projector, playing])
  useEffect(() => {
    if (reduced && reel) projector.seek(reel.still)
  }, [projector, reduced, reel])

  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
        <h2 className="sr-only">Films in the colors of the theme</h2>
        <Player
          ratio={format.size[0] / format.size[1]}
          label={playing ? "Pause" : "Play"}
          credit={REELS.find((entry) => entry.slug === slug)?.credit}
          disabled={isRecording}
          onPress={toggle}
        >
          <FilmScreen projector={projector} className="size-full" />
        </Player>
        <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-1 basis-80 items-center gap-3">
            <Button
              size="icon"
              className={PRIMARY}
              aria-label={playing ? "Pause" : "Play"}
              disabled={isRecording}
              onClick={toggle}
            >
              {playing ? (
                <PauseIcon className="fill-current" />
              ) : (
                <PlayIcon className="fill-current" />
              )}
            </Button>
            <Timeline
              projector={projector}
              scenes={reel?.scenes ?? []}
              disabled={isRecording}
              onToggle={toggle}
            />
          </div>
          <ToggleGroup
            aria-label="Format"
            disabled={isRecording}
            deselectable={false}
            value={[format.name]}
            onValueChange={([name]) =>
              setFormat(FORMATS.find((entry) => entry.name === name) ?? format)
            }
            className="gap-0.5"
          >
            {FORMATS.map(({ name }) => (
              <ToggleGroupItem key={name} value={name}>
                {name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Download
            name={slug}
            projector={projector}
            size={format.size}
            job={job}
            onJob={setJob}
            onStart={() => setPlaying(true)}
          />
        </div>
        <Techniques chosen={slug} disabled={isRecording} onChoose={setSlug} />
      </div>
    </div>
  )
}

/** The picture, as large as the room around it allows. */
function Player({
  ratio,
  label,
  credit,
  disabled,
  onPress,
  children,
}: {
  ratio: number
  label: string
  credit: string | undefined
  disabled: boolean
  onPress: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "[container-type:size] grid w-full shrink-0 place-items-center overflow-hidden rounded-xl border bg-muted @2xl:aspect-auto @2xl:min-h-72 @2xl:flex-1 @2xl:shrink",
        ratio > 1 ? "aspect-video" : "aspect-square"
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={label}
        disabled={disabled}
        onClick={onPress}
        className="relative"
        style={{
          aspectRatio: ratio,
          width: `min(100cqw, ${100 * ratio}cqh)`,
        }}
      >
        {children}
        {credit && (
          <span className="absolute bottom-2 left-2 rounded-md bg-popover px-2 py-1 text-xs font-medium text-popover-foreground">
            {credit}
          </span>
        )}
      </button>
    </div>
  )
}

function Download({
  name,
  projector,
  size,
  job,
  onJob,
  onStart,
}: {
  /** For the file. */
  name: string
  projector: Projector
  size: [number, number]
  /** The recording that is running. Aborting it stops the tape. */
  job: AbortController | undefined
  onJob: (job: AbortController | undefined) => void
  onStart: () => void
}) {
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => () => job?.abort(), [job])

  const record = async () => {
    const control = new AbortController()
    onJob(control)
    onStart()
    const film = await recordFilm(
      projector,
      () => readPalette(button.current!),
      size,
      control.signal
    )
    onJob(undefined)
    if (!film) return
    const link = document.createElement("a")
    link.href = URL.createObjectURL(film)
    link.download = `designrift-${name}.${film.type.split("/")[1]}`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  }

  return (
    <Button
      ref={button}
      variant="outline"
      className="ml-auto w-38"
      onClick={() => (job ? job.abort() : void record())}
    >
      {job ? (
        <SquareIcon data-icon="inline-start" className="fill-current" />
      ) : (
        <DownloadIcon data-icon="inline-start" />
      )}
      {job ? "Stop recording" : "Download"}
    </Button>
  )
}

/** Every technique as a small screen. They play as well, so you know what you get. */
function Techniques({
  chosen,
  disabled,
  onChoose,
}: {
  chosen: string
  disabled: boolean
  onChoose: (slug: string) => void
}) {
  const name = useId()
  return (
    <fieldset
      disabled={disabled}
      className="grid shrink-0 grid-cols-3 gap-2 @2xl:auto-cols-fr @2xl:grid-flow-col @2xl:grid-cols-none"
    >
      <legend className="sr-only">Technique</legend>
      {REELS.map((reel) => (
        <label
          key={reel.slug}
          className="group block press cursor-pointer rounded-lg text-xs font-medium [--press:0.985] has-focus-visible:ring-3 has-focus-visible:ring-ring has-disabled:cursor-default"
        >
          <input
            type="radio"
            name={name}
            value={reel.slug}
            checked={reel.slug === chosen}
            onChange={() => onChoose(reel.slug)}
            className="sr-only"
          />
          <span className="block aspect-video overflow-hidden rounded-lg border bg-muted ring-primary ring-offset-2 ring-offset-background group-hover:border-foreground group-has-checked:border-transparent group-has-checked:ring-2">
            <SmallScreen slug={reel.slug} />
          </span>
          <span className="mt-1.5 block truncate px-0.5 text-muted-foreground group-has-checked:text-foreground">
            {reel.name}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

function SmallScreen({ slug }: { slug: string }) {
  return <FilmScreen projector={useFilm(slug)} className="size-full" />
}
