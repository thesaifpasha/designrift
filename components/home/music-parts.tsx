"use client"

import { HeartIcon, PauseIcon, PlayIcon } from "lucide-react"
import { useEffect, useRef } from "react"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Play and pause trade places in one spot. */
export function PlayPause({ playing }: { playing: boolean }) {
  const icon =
    "absolute inset-0 size-full fill-current transition-[scale,opacity] duration-150 ease-out"
  return (
    <span aria-hidden className="relative block size-4 shrink-0">
      <PlayIcon className={cn(icon, playing && "scale-75 opacity-0")} />
      <PauseIcon className={cn(icon, !playing && "scale-75 opacity-0")} />
    </span>
  )
}

const BEATS = [
  { transform: ["scaleY(0.35)", "scaleY(1)", "scaleY(0.55)"], duration: 620 },
  { transform: ["scaleY(1)", "scaleY(0.3)", "scaleY(0.8)"], duration: 760 },
  { transform: ["scaleY(0.5)", "scaleY(0.9)", "scaleY(0.25)"], duration: 540 },
]

/** Three bars that move while music plays and hold still when it is paused. */
export function Equalizer({ playing }: { playing: boolean }) {
  const bars = useRef<HTMLSpanElement>(null)
  const beats = useRef<Animation[]>([])

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    beats.current = Array.from(bars.current?.children ?? [], (bar, i) => {
      const { transform, duration } = BEATS[i]
      return bar.animate(
        { transform },
        {
          duration,
          iterations: Infinity,
          direction: "alternate",
          easing: "ease-in-out",
        }
      )
    })
    return () => beats.current.forEach((beat) => beat.cancel())
  }, [])

  useEffect(() => {
    for (const beat of beats.current) {
      if (playing) beat.play()
      else beat.pause()
    }
  }, [playing])

  return (
    <span ref={bars} aria-hidden className="flex h-3.5 items-end gap-0.5">
      {BEATS.map(({ transform }, i) => (
        <span
          key={i}
          style={{ transform: transform[0] }}
          className="h-full w-0.75 origin-bottom bg-current"
        />
      ))}
    </span>
  )
}

/** Where the sparks of a like fly, clockwise from the top, and their colors. */
const SPARKS: [x: number, y: number, color: string][] = [
  [3, -21, "bg-current"],
  [19, -9, "bg-chart-4"],
  [16, 13, "bg-current"],
  [-3, 21, "bg-chart-5"],
  [-19, 9, "bg-current"],
  [-16, -13, "bg-chart-4"],
]

/** The heart pops and throws a few sparks. Taking a like back stays quiet. */
export function LikeButton({
  title,
  liked,
  onToggle,
  className,
}: {
  title: string
  liked: boolean
  onToggle: () => void
  className?: string
}) {
  const heart = useRef<SVGSVGElement>(null)
  const sparks = useRef<HTMLSpanElement>(null)

  const celebrate = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // var(--ease-out), which element.animate() can't read.
    const easing = "cubic-bezier(0.23, 1, 0.32, 1)"
    heart.current?.animate(
      { transform: ["scale(0.6)", "scale(1.25)", "scale(1)"] },
      { duration: 380, easing }
    )
    Array.from(sparks.current?.children ?? []).forEach((spark, i) => {
      const [x, y] = SPARKS[i]
      spark.animate(
        {
          transform: [
            `translate(${x * 0.4}px, ${y * 0.4}px) skewX(40deg)`,
            `translate(${x}px, ${y}px) skewX(40deg) scale(0.4)`,
          ],
          opacity: [1, 1, 0],
        },
        // They leave as the heart reaches its full size.
        { duration: 480, delay: 70 + (i % 3) * 25, easing }
      )
    })
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Like ${title}`}
      aria-pressed={liked}
      className={cn("relative active:bg-accent-active", className)}
      onClick={() => {
        onToggle()
        if (!liked) celebrate()
      }}
    >
      <HeartIcon ref={heart} className={cn(liked && "fill-current")} />
      <span
        ref={sparks}
        aria-hidden
        className="pointer-events-none absolute inset-0 grid place-items-center *:col-start-1 *:row-start-1"
      >
        {SPARKS.map(([, , color], i) => (
          <span key={i} className={cn("h-2.5 w-1.5 opacity-0", color)} />
        ))}
      </span>
    </Button>
  )
}

/** A thin rail. Its thumb shows up for a pointer or a key and grows when held. */
export function Rail({
  label,
  value,
  max,
  step,
  format,
  onChange,
  className,
}: {
  label: string
  value: number
  max: number
  step: number
  /** How a screen reader says the value. */
  format: Intl.NumberFormatOptions
  onChange: (value: number) => void
  className?: string
}) {
  return (
    <Slider
      value={value}
      max={max}
      step={step}
      format={format}
      onValueChange={onChange}
      className={className}
    >
      <SliderControl className="group/rail relative flex h-5 w-full cursor-pointer touch-none items-center select-none pointer-coarse:h-7">
        <SliderTrack className="relative h-1 w-full rounded-lg bg-muted">
          <SliderIndicator className="h-full rounded-lg bg-primary transition-colors group-hover/rail:bg-primary-hover group-active/rail:bg-primary-active" />
          <SliderThumb
            aria-label={label}
            className="block size-3.5 scale-50 rounded-full bg-primary opacity-0 ring-ring/50 transition-[scale,opacity,box-shadow] duration-150 ease-out group-hover/rail:scale-100 group-hover/rail:opacity-100 group-active/rail:scale-125 group-active/rail:opacity-100 has-focus-visible:scale-100 has-focus-visible:opacity-100 has-focus-visible:ring-3 pointer-coarse:scale-100 pointer-coarse:opacity-100"
          />
        </SliderTrack>
      </SliderControl>
    </Slider>
  )
}
