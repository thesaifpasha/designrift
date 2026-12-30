"use client"

import { CheckIcon, LockIcon } from "lucide-react"

import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

import { useGame } from "./game-engine"
import {
  Caption,
  CutButton,
  DIGITS,
  Gauge,
  Panel,
  plateOf,
} from "./game-modern-parts"
import { game } from "./game-modern-play"

/** What it takes to climb one level. Shots in the game above bring it. */
const STEP = 400

/** One for each level, from the first. */
const REWARDS: { name: string; Icon: () => React.ReactNode }[] = [
  { name: "Patch", Icon: Emblem },
  { name: "Spare cell", Icon: Cell },
  { name: "Hull paint", Icon: Paint },
  { name: "Visor", Icon: Visor },
  { name: "Core", Icon: Core },
  { name: "Banner", Icon: Banner },
  { name: "Deep cell", Icon: Cell },
  { name: "Decals", Icon: Paint },
  { name: "Medal", Icon: Medal },
  { name: "Reactor", Icon: Core },
]

const useClaimed = createSharedState([1, 2])

/** Rewards for playing. The level is the real one, so it grows with the game above. */
export function Season() {
  const { xp } = useGame(game)
  const [claimed, setClaimed] = useClaimed()
  const level = Math.min(REWARDS.length, Math.floor(xp / STEP) + 1)
  const isDone = level === REWARDS.length
  const open = REWARDS.map((_, index) => index + 1).filter(
    (tier) => tier <= level && !claimed.includes(tier)
  )

  return (
    <Panel
      index={6}
      title="Long Night"
      caption="Season 3, 21 days left"
      aside={
        <CutButton
          variant={open.length ? "solid" : "ghost"}
          disabled={!open.length}
          onClick={() => setClaimed([...claimed, ...open])}
        >
          {open.length ? `Claim ${open.length}` : "Claimed"}
        </CutButton>
      }
      className="h-full"
    >
      <div className="flex items-end gap-4 p-4 pb-3">
        <p className={cn(DIGITS, "text-5xl leading-none")}>{level}</p>
        <div className="min-w-0 flex-1 space-y-1.5 pb-0.5">
          <div className="flex justify-between gap-2">
            <Caption>Level</Caption>
            <Caption className="tabular-nums">
              {isDone ? "Complete" : `${xp % STEP} / ${STEP} XP`}
            </Caption>
          </div>
          <Gauge share={isDone ? 1 : (xp % STEP) / STEP} />
        </div>
      </div>
      <ol className="grid flex-1 auto-rows-fr grid-cols-3 gap-2 p-3 pt-0 @lg:grid-cols-5">
        {REWARDS.map(({ name, Icon }, index) => {
          const tier = index + 1
          const isClaimed = claimed.includes(tier)
          const isLocked = tier > level
          return (
            <li key={tier} className="@container/tier min-w-0">
              <button
                type="button"
                disabled={isClaimed || isLocked}
                aria-label={`Level ${tier}, ${name}: ${isClaimed ? "claimed" : isLocked ? "locked" : "claim"}`}
                onClick={() => setClaimed([...claimed, tier])}
                style={{ clipPath: plateOf("top", 10) }}
                className={cn(
                  "group flex size-full min-h-26 press flex-col items-center justify-between px-1.5 pt-2 pb-2 text-center outline-none focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring",
                  isLocked && "bg-muted text-muted-foreground",
                  isClaimed && "bg-accent text-accent-foreground",
                  !isLocked &&
                    !isClaimed &&
                    "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active"
                )}
              >
                <span
                  className={cn(
                    DIGITS,
                    "flex w-full items-center justify-between px-1 text-xs leading-none"
                  )}
                >
                  {String(tier).padStart(2, "0")}
                  {isLocked && <LockIcon className="mr-1.5 size-3" />}
                  {isClaimed && <CheckIcon className="mr-1.5 size-3.5" />}
                </span>
                <svg
                  viewBox="0 0 48 48"
                  aria-hidden
                  className={cn(
                    "size-14 transition-[scale] duration-200 ease-out group-enabled:group-hover:scale-110 motion-reduce:transition-none",
                    isLocked && "opacity-55",
                    isClaimed &&
                      "animate-in duration-300 zoom-in-50 motion-reduce:animate-none"
                  )}
                >
                  <Icon />
                </svg>
                <span className="w-full truncate text-xs font-medium">
                  {name}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}

/*
 * The rewards take the color of their text, in three strengths. So they can be
 * told apart from any ground that a text can stand on.
 */
const SOFT = "fill-current opacity-35"
const MID = "fill-current opacity-65"
const FULL = "fill-current"

function Emblem() {
  return (
    <>
      <path d="M24 3 42 13.5v21L24 45 6 34.5v-21Z" className={SOFT} />
      <path d="M24 9 36.8 16.5v15L24 39 11.2 31.5v-15Z" className={MID} />
      <path d="M20.5 15h8.4l6.7 17h-8.4Z" className={FULL} />
      <path d="M12.8 32V20.6L17.3 32Z" className={FULL} />
    </>
  )
}

function Cell() {
  return (
    <>
      <path d="M12 9h24l4 5v24l-4 5H12l-4-5V14Z" className={SOFT} />
      <path d="M18 4h12v5H18Z" className={MID} />
      <path d="M13 34h22v5H13Zm0-7.5h22v5H13Z" className={FULL} />
      <path d="M13 19h22v5H13Z" className={MID} />
      <path d="M13 14h22v2.5H13Z" className={SOFT} />
    </>
  )
}

function Paint() {
  return (
    <>
      <path d="M17 17h16v24l-3 3H20l-3-3Z" className={MID} />
      <path d="M17 25h16v9l-16-5Z" className={FULL} />
      <path d="M20 10h10v7H20Z" className={SOFT} />
      <path d="M22 5h6v5h-6Z" className={FULL} />
      <path d="M13 5.5 6 3v5Zm-7 6L13 9l-1 5Z" className={SOFT} />
      <path d="M9 7.6 4 6v3.4Z" className={MID} />
    </>
  )
}

function Visor() {
  return (
    <>
      <path
        d="M24 5c11 0 18 7.500 18 18.500V34l-6 8H12l-6-8V23.500C6 12.500 13 5 24 5Z"
        className={SOFT}
      />
      <path d="M10 20c4-3 24-3 28 0v8l-5 7H15l-5-7Z" className={FULL} />
      <path
        d="M12 21.500c2.500-1.200 6-1.800 9-2l-5.500 14-3.500-6Z"
        className="fill-background opacity-40"
      />
      <path d="M16 42h16l-2 3H18Z" className={MID} />
    </>
  )
}

function Core() {
  return (
    <>
      <circle cx="24" cy="24" r="20" className={SOFT} />
      <path
        d="M24 4a20 20 0 0 1 17.300 10l-8.600 5A10 10 0 0 0 24 14ZM6.700 34a20 20 0 0 1 0-20l8.600 5a10 10 0 0 0 0 10Zm34.600 0A20 20 0 0 1 24 44V34a10 10 0 0 0 8.700-5Z"
        className={MID}
      />
      <circle cx="24" cy="24" r="6.500" className={FULL} />
    </>
  )
}

function Banner() {
  return (
    <>
      <path d="M10 4h4v41h-4Z" className={FULL} />
      <path d="M14 7h26l-6 9 6 9H14Z" className={MID} />
      <path d="M14 25h20l-3 5H14Z" className={SOFT} />
      <path d="M19 11h5l5 10h-5Z" className={FULL} />
    </>
  )
}

function Medal() {
  return (
    <>
      <path d="M13 3h9l5 15h-9Z" className={SOFT} />
      <path d="M35 3h-9l-5 15h9Z" className={MID} />
      <circle cx="24" cy="31" r="14" className={MID} />
      <path
        d="m24 21 2.900 6.200 6.800.8-5 4.700 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.700 6.800-.8Z"
        className={FULL}
      />
    </>
  )
}
