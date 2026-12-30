"use client"

import { CheckIcon } from "lucide-react"
import { useId } from "react"

import { cn } from "@/lib/utils"

import { Caption, Divider, SKIN, Star, Title } from "./game-fantasy-parts"
import { useWorld } from "./game-fantasy-play"
import { BOSS } from "./game-fantasy-rules"

/** The pass from above: two walls of rock, the gate across it, the fires and him. */
export function RoundMap({ className }: { className?: string }) {
  const id = useId()
  const isDown = useWorld((world) => world.fight.stage === "won")
  return (
    <svg
      role="img"
      aria-label="Map of the pass"
      viewBox="-50 -50 100 100"
      fill="none"
      className={cn(SKIN, className)}
    >
      <defs>
        <clipPath id={`${id}c`}>
          <circle r="42" />
        </clipPath>
        <linearGradient id={`${id}m`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="var(--metal-hi)" />
          <stop offset="0.45" stopColor="var(--metal)" />
          <stop offset="1" stopColor="var(--metal-lo)" />
        </linearGradient>
      </defs>
      <circle r="49" fill="var(--metal-lo)" />
      <circle r="42" fill="var(--card)" />
      <g clipPath={`url(#${id}c)`} strokeLinecap="round">
        <g stroke="var(--muted-foreground)" strokeWidth="0.7" opacity="0.7">
          <path d="M-50-30C-30-26-22-10-26 6-30 22-24 36-34 50M-50-14C-38-12-34-2-36 8-38 22-34 34-44 50M-50 4C-46 8-45 20-50 30" />
          <path d="M50-36C34-30 22-16 26 0 30 18 22 34 32 50M50-18C40-14 34-4 36 8 38 22 34 36 42 50M50 2C46 8 45 20 50 32" />
        </g>
        <path
          d="M-9 44C-6 28-10 12-4 0-1-8 4-18 2-44"
          stroke="var(--border)"
          strokeWidth="7"
          opacity="0.9"
        />
        <path
          d="M-9 44C-6 28-10 12-4 0-1-8 4-18 2-44"
          stroke="var(--metal)"
          strokeWidth="0.6"
          strokeDasharray="2 2.5"
        />
        <path
          d="M-30-15H-9M9-15H27"
          stroke="var(--foreground)"
          strokeWidth="3"
          strokeLinecap="butt"
        />
        <path
          d="M-9-15V-12M9-15V-12"
          stroke="var(--foreground)"
          strokeWidth="2.6"
          strokeLinecap="butt"
        />
        <circle cx="-9" cy="16" r="1.8" fill="var(--primary)" />
        <circle cx="10" cy="8" r="1.8" fill="var(--primary)" />
        {!isDown && (
          <g>
            <circle
              cx="1"
              cy="-3"
              r="6.5"
              fill="var(--highlight)"
              opacity="0.25"
            />
            <path
              d="M1-8.5 5.5-3 1 2.5-3.5-3Z"
              fill="var(--highlight)"
              stroke="var(--card)"
              strokeWidth="0.8"
            />
          </g>
        )}
        <path
          d="M-4 31 0 20l4 11-4-2.5Z"
          fill="var(--foreground)"
          stroke="var(--card)"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
      </g>
      <circle r="45.5" stroke={`url(#${id}m)`} strokeWidth="5" />
      <circle r="42" stroke="var(--metal-lo)" strokeWidth="0.8" />
      <circle
        r="45.5"
        stroke="var(--metal-hi)"
        strokeWidth="2.4"
        strokeDasharray="0.5 23.32"
        strokeDashoffset="0.25"
      />
      <path
        d="M0-49.5 2-45.5 0-41.5-2-45.5Z"
        fill="var(--highlight)"
        stroke="var(--metal-lo)"
        strokeWidth="0.5"
      />
    </svg>
  )
}

function Goal({
  done,
  children,
}: {
  done: boolean
  children: React.ReactNode
}) {
  return (
    <li
      className={cn(
        "flex items-start gap-1.5",
        done && "text-muted-foreground"
      )}
    >
      <span
        className={cn(
          "mt-0.5 grid size-3 shrink-0 place-items-center rounded-full border border-(--metal)",
          done && "bg-primary text-primary-foreground"
        )}
      >
        {done && <CheckIcon aria-hidden className="size-2.5" strokeWidth={3} />}
      </span>
      {children}
    </li>
  )
}

/** What there is to do in this fight, and how far it is done. */
export function Quest({ className }: { className?: string }) {
  const { boss, breaks, falls, stage } = useWorld((world) => world.fight)
  const left = Math.ceil((boss.health / BOSS.health) * 100)
  return (
    <section
      aria-label="Quest"
      className={cn(
        SKIN,
        "rounded-lg border border-(--metal) bg-card/90 px-3 py-2 text-xs text-card-foreground",
        className
      )}
    >
      <Caption className="flex items-center gap-1">
        <Star className="size-2.5 text-highlight" />
        Quest
      </Caption>
      <Title className="mt-1 text-base">The Winter King</Title>
      <Divider className="my-1.5" />
      <ul className="flex flex-col gap-1">
        <Goal done={stage === "won"}>
          Send {BOSS.name} back to the ice
          <span className="ml-auto font-mono tabular-nums">{left}%</span>
        </Goal>
        <Goal done={breaks >= 2}>
          Break what he winds up
          <span className="ml-auto font-mono tabular-nums">
            {Math.min(breaks, 2)}/2
          </span>
        </Goal>
        <Goal done={stage === "won" && falls === 0}>Do not fall</Goal>
      </ul>
    </section>
  )
}
