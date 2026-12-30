"use client"

import { cn } from "@/lib/utils"
import { createSharedState } from "@/lib/shared-state"

import {
  STARS,
  canDim,
  canLight,
  pointsOf,
  toggleStar,
  type TalentStar,
} from "./game-fantasy-talents"
import { GIFTS } from "./game-fantasy-items"
import { Caption, Frame, Gems, Star, Title } from "./game-fantasy-parts"
import { equip, useWorld } from "./game-fantasy-play"

const useChosen = createSharedState(STARS[2].id)

/** Faint stars that belong to no sign, always in the same places. */
const DUST = Array.from({ length: 46 }, (_, index) => ({
  x: (index * 61.8) % 100,
  y: (index * 38.2 + (index % 7) * 9) % 100,
  size: 0.25 + ((index * 7) % 5) * 0.09,
}))

/** What a star gives, in words. */
function giftOf(star: TalentStar) {
  const gift = GIFTS.find(({ key }) => star[key])
  if (gift) return `${gift.name} +${star[gift.key]}${gift.unit}`
  if (star.flasks) return `Flasks +${star.flasks}`
  return `The Wheel fills ${star.wheel}% faster`
}

/**
 * The talents are the stars of the Archer. A point lights the next star along a
 * line, and comes back when the last star of a line goes dark again.
 */
export function Talents({ className }: { className?: string }) {
  const hero = useWorld((world) => world.hero)
  const [chosenId, setChosen] = useChosen()
  const chosen = STARS.find(({ id }) => id === chosenId)!
  const points = pointsOf(hero)
  const isLit = (id?: string) => !id || hero.stars.includes(id)
  const before = STARS.find(({ id }) => id === chosen.after)
  return (
    <Frame
      title="The Archer"
      caption="Talents"
      aside={
        <span className="flex items-center gap-1.5 pb-1">
          <Caption>{points === 1 ? "1 point" : `${points} points`}</Caption>
          <Gems
            count={points}
            of={Math.max(points, 3)}
            tone="highlight"
            cut="star"
          />
        </span>
      }
      className={className}
    >
      <div className="relative min-h-52 flex-1 overflow-hidden rounded-md border border-(--metal)/50 bg-secondary/50">
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          {DUST.map(({ x, y, size }) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r={size}
              className="fill-muted-foreground/60"
            />
          ))}
          {STARS.map((star) => {
            const from = STARS.find(({ id }) => id === star.after)
            return (
              from && (
                <line
                  key={star.id}
                  x1={from.x}
                  y1={from.y}
                  x2={star.x}
                  y2={star.y}
                  vectorEffect="non-scaling-stroke"
                  strokeDasharray={isLit(star.id) ? undefined : "2 4"}
                  className={cn(
                    "stroke-1",
                    isLit(star.id) ? "stroke-highlight" : "stroke-(--metal)/70"
                  )}
                />
              )
            )
          })}
        </svg>
        {STARS.map((star) => {
          const lit = isLit(star.id)
          const open = canLight(hero, star)
          return (
            <button
              key={star.id}
              type="button"
              aria-label={`${star.name}, ${lit ? "lit" : "dark"}`}
              aria-pressed={lit}
              aria-current={star.id === chosen.id}
              onPointerEnter={() => setChosen(star.id)}
              onFocus={() => setChosen(star.id)}
              onClick={() => equip((hero) => toggleStar(hero, star))}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              className={cn(
                "absolute grid size-9 -translate-1/2 press place-items-center rounded-full border bg-card text-(--metal) outline-none focus-visible:ring-3 focus-visible:ring-ring/60 aria-[current=true]:border-foreground",
                lit
                  ? "border-highlight text-highlight"
                  : open
                    ? "border-(--metal-hi) text-(--metal-hi) hover:bg-secondary"
                    : "border-(--metal)/50 opacity-70"
              )}
            >
              <Star className={lit ? "size-5" : "size-3.5"} />
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex min-h-16 items-start gap-3">
        <div className="min-w-0 flex-1">
          <Title className="text-base">{chosen.name}</Title>
          <p className="mt-0.5 text-xs text-muted-foreground">{chosen.text}</p>
        </div>
        <div className="shrink-0 text-right text-xs">
          <p className="font-medium">{giftOf(chosen)}</p>
          <Caption className="mt-1 block tracking-normal normal-case">
            {isLit(chosen.id)
              ? canDim(hero, chosen)
                ? "Take the point back"
                : "Others hang on it"
              : canLight(hero, chosen)
                ? "Light it"
                : points === 0
                  ? "No point left"
                  : `Light ${before?.name} first`}
          </Caption>
        </div>
      </div>
    </Frame>
  )
}
