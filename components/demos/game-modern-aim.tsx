"use client"

import { useState } from "react"

import hall from "@/components/graphics/scenes/hangar/strips.avif"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { useMotion } from "./game-modern-frame"
import { FoeIcon } from "./game-modern-icons"
import { Caption, CutButton, DIGITS, Panel, plateOf } from "./game-modern-parts"
import {
  ReticleMark,
  TONES,
  useReticle,
  type Reticle,
} from "./game-modern-reticle"

const STOCK: Reticle = {
  gap: 5,
  length: 9,
  weight: 2,
  hasDot: true,
  hasRing: false,
  isTee: false,
  tone: "foreground",
}
const SIZES = [
  { key: "gap", label: "Gap", most: 14 },
  { key: "length", label: "Length", most: 18 },
  { key: "weight", label: "Weight", most: 5 },
] as const
const SHAPES = [
  { key: "hasDot", label: "Dot" },
  { key: "hasRing", label: "Ring" },
  { key: "isTee", label: "No top" },
] as const
const SWATCHES: Record<keyof typeof TONES, string> = {
  foreground: "bg-foreground",
  primary: "bg-primary",
  highlight: "bg-highlight",
}

const DRIFT = [
  { translate: "-2.25rem 0.25rem" },
  { translate: "2.25rem -0.25rem" },
]
const KICK = [{ scale: 1 }, { scale: 1.5, offset: 0.25 }, { scale: 1 }]

/**
 * A drone drifts through a corner of the hall, with the crosshair on it as the
 * game will show it. A click is a shot, and it says whether it would have hit.
 */
function Range({ reticle }: { reticle: Reticle }) {
  const [shots, setShots] = useState({ fired: 0, hit: 0, wasHit: false })
  const target = useMotion<HTMLDivElement>(DRIFT, {
    ms: 2600,
    on: 0,
    repeat: Infinity,
    ease: "ease-in-out",
  })
  const kick = useMotion<HTMLDivElement>(KICK, { ms: 170, on: shots.fired })
  const fire = (event: React.MouseEvent<HTMLButtonElement>) => {
    const range = event.currentTarget.getBoundingClientRect()
    const drone = target.current!.getBoundingClientRect()
    const off = Math.hypot(
      drone.left + drone.width / 2 - range.left - range.width / 2,
      drone.top + drone.height / 2 - range.top - range.height / 2
    )
    const wasHit = off < drone.width * 0.42
    setShots({
      fired: shots.fired + 1,
      hit: shots.hit + (wasHit ? 1 : 0),
      wasHit,
    })
  }
  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        aria-label="Fire a test shot"
        onClick={fire}
        style={{ clipPath: plateOf("both", 12) }}
        className="relative grid aspect-square w-full cursor-crosshair place-items-center overflow-hidden bg-primary-12 outline-none focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring dark:bg-primary-1"
      >
        <span
          aria-hidden
          style={{ maskImage: `url(${hall.src})` }}
          className="absolute inset-0 bg-primary-8 [mask-mode:luminance] mask-size-[520%] mask-position-[62%_46%] mask-no-repeat"
        />
        <div ref={target} className="absolute">
          <FoeIcon
            name="bravo"
            className={cn(
              "size-14 transition-colors duration-150",
              shots.wasHit
                ? "text-highlight"
                : "text-background dark:text-foreground"
            )}
          />
        </div>
        <div ref={kick} className="relative">
          <ReticleMark reticle={reticle} />
        </div>
      </button>
      <div className="flex items-baseline justify-between px-1">
        <Caption>
          {shots.fired ? (shots.wasHit ? "Hit" : "Miss") : "Fire a shot"}
        </Caption>
        <span className={cn(DIGITS, "text-xs")}>
          {shots.hit}/{shots.fired}
        </span>
      </div>
    </div>
  )
}

/** The crosshair of the game above, to be shaped while it plays. */
export function Aim() {
  const [reticle, setReticle] = useReticle()
  const set = (change: Partial<Reticle>) =>
    setReticle({ ...reticle, ...change })
  return (
    <Panel
      index={2}
      title="Crosshair"
      caption="Changes in the game at once"
      className="h-full"
      aside={
        <CutButton variant="ghost" onClick={() => setReticle(STOCK)}>
          Reset
        </CutButton>
      }
    >
      <div className="grid flex-1 grid-cols-[minmax(0,10rem)_minmax(0,1fr)] gap-4 p-4 @max-xs:grid-cols-1">
        <Range reticle={reticle} />
        <div className="flex min-w-0 flex-col justify-between gap-3">
          {SIZES.map(({ key, label, most }) => (
            <label key={key} className="block">
              <span className="mb-1.5 flex items-baseline justify-between">
                <Caption>{label}</Caption>
                <span className={cn(DIGITS, "text-xs")}>{reticle[key]}</span>
              </span>
              <Slider
                aria-label={label}
                min={key === "weight" ? 1 : 0}
                max={most}
                value={[reticle[key]]}
                onValueChange={(value) =>
                  set({ [key]: Array.isArray(value) ? value[0] : value })
                }
              />
            </label>
          ))}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {SHAPES.map(({ key, label }) => (
              <label
                key={key}
                className="flex items-center gap-1.5 text-xs font-medium"
              >
                <Switch
                  size="sm"
                  checked={reticle[key]}
                  onCheckedChange={(checked) => set({ [key]: checked })}
                />
                {label}
              </label>
            ))}
          </div>
          <div
            role="radiogroup"
            aria-label="Color"
            className="flex items-center gap-2"
          >
            <Caption className="mr-auto">Color</Caption>
            {(Object.keys(SWATCHES) as (keyof typeof TONES)[]).map((tone) => (
              <button
                key={tone}
                type="button"
                role="radio"
                aria-checked={reticle.tone === tone}
                aria-label={tone}
                onClick={() => set({ tone })}
                className={cn(
                  "h-5 w-9 press skew-x-[40deg] border border-border-hover outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring",
                  SWATCHES[tone],
                  reticle.tone === tone &&
                    "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </Panel>
  )
}
