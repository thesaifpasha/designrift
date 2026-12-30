"use client"

import { useId } from "react"

import { Earthrise, Print, SplitRock } from "@/components/graphics/plates"
import sky from "@/components/graphics/scenes/hangar/sky.avif"
import strips from "@/components/graphics/scenes/hangar/strips.avif"
import sun from "@/components/graphics/scenes/hangar/sun.avif"
import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

import { SQUAD } from "./game-modern-data"
import {
  Caption,
  CutButton,
  DIGITS,
  Panel,
  Plate,
  plateOf,
} from "./game-modern-parts"

/** The hall we are in, printed from the lights of its render. */
const Hall = () => (
  <Print
    className="mask-[center_45%]"
    paper="bg-primary-12 dark:bg-primary-1"
    plates={[
      [sky, "bg-primary-8 dark:bg-primary-6"],
      [strips, "bg-primary-4 dark:bg-primary-11"],
      [sun, "bg-highlight"],
    ]}
  />
)

const MAPS = [
  { id: "dock", name: "Dock 07", kind: "Hold the relay", Picture: Hall },
  {
    id: "far",
    name: "Far Side",
    kind: "Escort",
    Picture: () => <Earthrise credit="" className="mask-[center_17%]" />,
  },
  {
    id: "rock",
    name: "Split Rock",
    kind: "Capture",
    Picture: () => <SplitRock className="mask-[center_42%]" />,
  },
]

/** Whoever votes, by their letters. You come first. */
type Votes = Record<string, string>
const YOU = "YOU"
const VOTERS = [YOU, ...SQUAD.map(({ tag }) => tag)]

/** Vita trusts you, Okafor always wants the same, and Lindh is tired of the dock. */
const opinionOf = (tag: string, yours: string) =>
  tag === "OK" ? "rock" : tag === "LD" && yours === "dock" ? "far" : yours

const useVotes = createSharedState<Votes>({})

/** A vote for the next map. The squad waits for you, then everybody chooses. */
export function Maps() {
  const [votes, setVotes] = useVotes()
  const name = useId()
  const yours = votes[YOU]
  const isDecided = VOTERS.every((tag) => votes[tag])
  const countOf = (id: string) =>
    VOTERS.filter((tag) => votes[tag] === id).length
  const winner =
    isDecided &&
    MAPS.reduce((best, map) =>
      countOf(map.id) > countOf(best.id) ? map : best
    )

  const vote = (id: string) => {
    let cast: Votes = { [YOU]: id }
    setVotes(cast)
    SQUAD.forEach(({ tag }, index) =>
      setTimeout(
        () => {
          cast = { ...cast, [tag]: opinionOf(tag, id) }
          setVotes(cast)
        },
        550 + index * 480
      )
    )
  }

  return (
    <Panel
      index={5}
      title="Next map"
      caption={
        winner
          ? `${winner.name} wins`
          : yours
            ? "The squad is voting"
            : "Your vote counts first"
      }
      aside={
        winner && (
          <CutButton variant="ghost" onClick={() => setVotes({})}>
            Again
          </CutButton>
        )
      }
      className="h-full"
    >
      <fieldset
        disabled={yours !== undefined}
        className="grid min-w-0 flex-1 auto-rows-fr gap-2 p-3"
      >
        <legend className="sr-only">Vote for the next map</legend>
        {MAPS.map(({ id, name: label, kind, Picture }) => {
          const isOut = winner && winner.id !== id
          return (
            <label
              key={id}
              style={{ clipPath: plateOf("both", 12) }}
              className={cn(
                "group relative block min-h-28 cursor-pointer overflow-hidden bg-border p-px has-disabled:cursor-default",
                "hover:bg-foreground has-checked:bg-primary has-focus-visible:bg-ring has-disabled:hover:bg-border has-disabled:has-checked:bg-primary"
              )}
            >
              <input
                type="radio"
                name={name}
                value={id}
                checked={yours === id}
                onChange={() => vote(id)}
                className="sr-only"
              />
              <span
                aria-hidden
                style={{ clipPath: plateOf("both", 12) }}
                className={cn(
                  "absolute inset-px overflow-hidden transition-opacity duration-300 *:transition-[scale] *:duration-500 *:ease-out group-hover:*:scale-105 motion-reduce:*:transition-none",
                  isOut && "opacity-35"
                )}
              >
                <Picture />
              </span>
              <Plate
                cut="top"
                size={12}
                tone={winner && !isOut ? "primary" : "popover"}
                className="absolute bottom-0 left-0 py-2 pr-6 pl-4"
              >
                <span className="block text-sm leading-tight font-semibold tracking-wide uppercase">
                  {label}
                </span>
                {winner && !isOut ? (
                  <span className="text-[0.625rem] leading-tight font-medium tracking-[0.14em] uppercase">
                    {countOf(id)} of {VOTERS.length} votes
                  </span>
                ) : (
                  <Caption>{kind}</Caption>
                )}
              </Plate>
              <span className="absolute top-2.5 right-5 flex gap-1">
                {VOTERS.filter((tag) => votes[tag] === id).map((tag) => (
                  <span
                    key={tag}
                    className={cn(
                      DIGITS,
                      "animate-in px-2 py-1 text-[0.625rem] leading-none duration-200 zoom-in-75 fade-in motion-reduce:animate-none",
                      tag === YOU
                        ? "bg-primary text-primary-foreground"
                        : "bg-popover text-popover-foreground"
                    )}
                  >
                    {tag}
                  </span>
                ))}
              </span>
            </label>
          )
        })}
      </fieldset>
    </Panel>
  )
}
