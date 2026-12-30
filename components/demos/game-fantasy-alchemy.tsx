"use client"

import { cn } from "@/lib/utils"
import { createSharedState } from "@/lib/shared-state"

import {
  BREWS,
  HERBS,
  brew,
  brewOf,
  type Brew,
  type Herb,
} from "./game-fantasy-herbs"
import {
  Caption,
  Divider,
  Frame,
  GameButton,
  Gem,
  Title,
} from "./game-fantasy-parts"
import { equip, useWorld } from "./game-fantasy-play"
import { Vessel } from "./game-fantasy-vessel"

const usePicked = createSharedState<Herb[]>(["emberroot"])

/** Two herbs go into the glass. What comes out stands on the shelf until the next fight. */
export function Alchemy({ className }: { className?: string }) {
  const { herbs, shelf } = useWorld((world) => world.hero)
  const [picked, setPicked] = usePicked()
  const kind = brewOf(picked)
  const result = kind && BREWS[kind]
  const hasAll = picked.every((herb) => herbs[herb] > 0)
  const toggle = (herb: Herb) =>
    setPicked(
      picked.includes(herb)
        ? picked.filter((other) => other !== herb)
        : [...picked, herb].slice(-2)
    )
  return (
    <Frame title="The Kettle" caption="Alchemy" className={className}>
      <div className="flex items-center gap-3">
        <ul className="flex flex-1 flex-col gap-1.5">
          {(Object.keys(HERBS) as Herb[]).map((herb) => (
            <li key={herb}>
              <button
                type="button"
                aria-pressed={picked.includes(herb)}
                disabled={herbs[herb] === 0}
                onClick={() => toggle(herb)}
                className="flex h-10 w-full press items-center gap-2 rounded-md border border-(--metal)/50 bg-secondary/60 px-2.5 text-left outline-none [--press:0.985] hover:border-(--metal) focus-visible:ring-3 focus-visible:ring-ring/60 disabled:opacity-50 aria-pressed:border-(--metal) aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
              >
                <Gem
                  tone={HERBS[herb].tone}
                  cut={HERBS[herb].cut}
                  className="size-4"
                />
                <span className="flex-1 truncate font-medium">
                  {HERBS[herb].name}
                </span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {herbs[herb]}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Vessel
          value={picked.length}
          max={2}
          tone={result?.tone ?? "metal"}
          label="Herbs in the glass"
          tag={
            <Caption className="text-card-foreground">
              {picked.length} of 2
            </Caption>
          }
          className="w-24 shrink-0 @md:w-28"
        />
      </div>
      <Divider className="my-3" tone={result?.tone} />
      <div className="flex flex-1 items-start gap-3">
        <div className="min-w-0 flex-1">
          <Title className="text-base">
            {result?.name ?? "Pick two herbs"}
          </Title>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {result?.text ?? "Each pair gives something else."}
          </p>
        </div>
        <GameButton
          kind="forged"
          disabled={!kind || !hasAll}
          onClick={() => kind && equip((hero) => brew(hero, kind))}
        >
          Brew
        </GameButton>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-1.5">
        {(Object.keys(BREWS) as Brew[]).map((brew) => (
          <div
            key={brew}
            className={cn(
              "rounded-md border border-(--metal)/50 px-2 py-1.5",
              shelf[brew] > 0 && "bg-secondary text-secondary-foreground"
            )}
          >
            <dt>
              <Caption className="block truncate">{BREWS[brew].name}</Caption>
            </dt>
            <dd className="mt-1 font-mono text-sm tabular-nums">
              {shelf[brew]}
            </dd>
          </div>
        ))}
      </dl>
      <Caption className="mt-1.5 block tracking-normal normal-case">
        On the shelf for the next fight.
      </Caption>
    </Frame>
  )
}
