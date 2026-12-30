"use client"

import { cn } from "@/lib/utils"

import {
  Bar,
  Caption,
  Flourish,
  Gem,
  Key,
  SKIN,
  Title,
} from "./game-fantasy-parts"
import { useWorld } from "./game-fantasy-play"
import { BOSS, MOVES, SPELLS, isOver } from "./game-fantasy-rules"
import { Mark, useSpan } from "./game-fantasy-time"

const FILL = [{ scale: "0 1" }, { scale: "1 1" }]

const keyOf = (id: string) => SPELLS.find((spell) => spell.id === id)!.key

/**
 * What he winds up, how long it still takes, and what helps against it. It
 * stands above the spells, and keeps its place while there is nothing to show.
 */
export function WindUp({ className }: { className?: string }) {
  const move = useWorld((world) => world.fight.boss.move)
  const ref = useSpan<HTMLSpanElement>(move, FILL)
  const { name, breaks } = move ? MOVES[move.id] : MOVES.slam
  return (
    <div
      aria-live="polite"
      className={cn(
        "flex h-7 items-center gap-2",
        !move && "invisible",
        className
      )}
    >
      <div className="relative h-full min-w-0 flex-1 overflow-hidden rounded-sm border border-(--metal) bg-popover text-popover-foreground">
        <span
          key={move?.from}
          ref={ref}
          className={cn(
            "absolute inset-0 origin-left",
            breaks ? "bg-highlight/35" : "bg-destructive/30"
          )}
        />
        <span className="relative flex h-full items-center gap-1.5 px-2 text-xs font-medium">
          <Gem
            tone={breaks ? "highlight" : "destructive"}
            cut={breaks ? "star" : "shield"}
          />
          <span className="truncate">{name}</span>
          <span className="ml-auto flex shrink-0 items-center gap-1 text-muted-foreground">
            {breaks ? "Break it" : "Ward it"}
            <Key>{keyOf(breaks ? "twins" : "ward")}</Key>
          </span>
        </span>
      </div>
    </div>
  )
}

/** His name, his phases, his health and what he is about to do. */
export function BossPlate({ className }: { className?: string }) {
  const { boss, counted, stage, round } = useWorld((world) => world.fight)
  const note = useWorld((world) => world.fight.note)
  return (
    <section
      aria-label={`${BOSS.name}, ${BOSS.title}`}
      className={cn(
        SKIN,
        "relative isolate rounded-lg border border-(--metal) bg-card/90 px-3 pt-1.5 pb-1 text-card-foreground shadow-[inset_0_1px_0_var(--metal-hi)]",
        className
      )}
    >
      <Flourish className="absolute -top-px -left-px -z-10 h-8 w-auto" />
      <Flourish className="absolute -top-px -right-px -z-10 h-8 w-auto -scale-x-100" />
      <header className="flex items-center gap-2 px-5">
        <Title className="min-w-0 flex-1 truncate text-base @2xl/stage:text-lg">
          {BOSS.name}
          <span className="text-muted-foreground">, {BOSS.title}</span>
        </Title>
        <span className="hidden font-mono text-xs text-muted-foreground tabular-nums @md/stage:inline">
          {boss.health} / {BOSS.health}
        </span>
        <span className="flex shrink-0 items-center gap-0.5">
          {BOSS.phaseNames.map((name, index) => (
            <Gem
              key={name}
              cut="diamond"
              tone="highlight"
              empty={index > boss.phase}
            />
          ))}
        </span>
      </header>
      <Bar
        value={stage === "rise" ? BOSS.health : boss.health}
        max={BOSS.health}
        tone="highlight"
        marks={BOSS.phases}
        label={`Health of ${BOSS.name}`}
        className="mt-1 h-3.5"
      />
      <div className="mt-1 flex h-5 items-center gap-1.5">
        <Caption>{BOSS.phaseNames[boss.phase]}</Caption>
        {!isOver(boss.drenched, counted) && (
          <Mark
            key={boss.drenched!.from}
            span={boss.drenched!}
            label="Drenched"
          />
        )}
        {!isOver(boss.stunned, counted) && (
          <Mark
            key={boss.stunned!.from}
            span={boss.stunned!}
            label="Stunned"
            className="bg-highlight/35"
          />
        )}
        <Caption
          aria-live="polite"
          className="ml-auto truncate tracking-normal normal-case"
        >
          {note ?? `Round ${round}`}
        </Caption>
      </div>
    </section>
  )
}
