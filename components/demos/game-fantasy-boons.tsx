"use client"

import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

import {
  Caption,
  Frame,
  GameButton,
  Gems,
  Halo,
  Medallion,
  Title,
  TONES,
  type Tone,
} from "./game-fantasy-parts"
import { SignMark, type Sign } from "./game-fantasy-signs"

interface Boon {
  sign: Sign
  /** The card of the tarot that belongs to the sign. */
  card: string
  name: string
  gift: string
  tone: Tone
  /** How rare it is, in gems from 1 to 4. */
  gems: number
}

/** The order in which the stars deal them. */
const BOONS: Boon[] = [
  {
    sign: "leo",
    card: "VIII",
    name: "Lion\u2019s Breath",
    gift: "Fire spells burn three seconds longer.",
    tone: "primary",
    gems: 2,
  },
  {
    sign: "libra",
    card: "XI",
    name: "Even Scales",
    gift: "Half of all healing also fills your mana.",
    tone: "highlight",
    gems: 3,
  },
  {
    sign: "cancer",
    card: "VII",
    name: "Borrowed Shell",
    gift: "Blocks one blow every twenty seconds.",
    tone: "success",
    gems: 1,
  },
  {
    sign: "aquarius",
    card: "XVII",
    name: "Open Jar",
    gift: "Mana returns a third faster.",
    tone: "info",
    gems: 1,
  },
  {
    sign: "scorpio",
    card: "XIII",
    name: "Patient Venom",
    gift: "Whatever you poison also slows down.",
    tone: "destructive",
    gems: 2,
  },
  {
    sign: "sagittarius",
    card: "XIV",
    name: "Long String",
    gift: "The first spell of a fight strikes twice.",
    tone: "warning",
    gems: 4,
  },
  {
    sign: "gemini",
    card: "VI",
    name: "Second Shadow",
    gift: "One spell in eight costs nothing.",
    tone: "primary",
    gems: 3,
  },
  {
    sign: "pisces",
    card: "XVIII",
    name: "Two Currents",
    gift: "Potions keep working a little longer.",
    tone: "info",
    gems: 1,
  },
  {
    sign: "capricorn",
    card: "XV",
    name: "Sure Foot",
    gift: "Snow and ice no longer slow you.",
    tone: "highlight",
    gems: 2,
  },
]
const RARITY = ["Common", "Rare", "Epic", "Mythic"]
const HAND = 3
/** More would not fit on the belt. */
const MOST = 6
const CASTS = 2

/** `first` is where the current three begin, `taken` holds the places of the chosen ones. */
const useDeal = createSharedState({
  first: 0,
  taken: [] as number[],
  casts: CASTS,
})

/** The next three that are not on the belt yet. */
function draw(first: number, taken: number[]) {
  const hand: number[] = []
  for (let next = first; hand.length < HAND; next++) {
    const place = next % BOONS.length
    if (!taken.includes(place)) hand.push(place)
  }
  return hand
}

/** After a fight, the stars offer three gifts, and one may be kept. */
export function Boons() {
  const [deal, setDeal] = useDeal()
  const { first, taken, casts } = deal
  const hand = draw(first, taken)
  const next = hand[HAND - 1] + 1
  const isFull = taken.length === MOST

  return (
    <Frame
      caption="After the fight"
      title="Choose a boon"
      aside={
        isFull ? (
          <GameButton
            onClick={() => setDeal({ first, taken: [], casts: CASTS })}
          >
            Empty the belt
          </GameButton>
        ) : (
          <GameButton
            disabled={!casts}
            onClick={() => setDeal({ first: next, taken, casts: casts - 1 })}
          >
            Cast again
            <Gems count={casts} of={CASTS} cut="star" tone="warning" />
          </GameButton>
        )
      }
      className="h-full"
    >
      <ul className="grid flex-1 grid-cols-3 gap-2.5">
        {hand.map((place) => {
          const { sign, card, name, gift, tone, gems } = BOONS[place]
          return (
            <li key={`${first} ${place}`} className="grid min-w-0">
              <button
                type="button"
                disabled={isFull}
                onClick={() =>
                  setDeal({
                    first: next,
                    taken: [...taken, place],
                    casts: CASTS,
                  })
                }
                className="group relative flex min-w-0 press animate-in flex-col items-center rounded-lg border border-(--metal) bg-popover px-2.5 pt-2.5 pb-3.5 text-center text-popover-foreground shadow-[inset_0_1px_0_var(--metal-hi)] duration-300 outline-none fade-in slide-in-from-bottom-2 after:pointer-events-none after:absolute after:inset-[3px] after:rounded-[calc(var(--radius-lg)-3px)] after:border after:border-(--metal)/35 focus-visible:ring-3 focus-visible:ring-ring/60 enabled:hover:bg-accent enabled:hover:text-accent-foreground enabled:hover:after:border-(--metal-hi) disabled:opacity-60 motion-reduce:animate-none"
              >
                <Title
                  as="span"
                  aria-hidden
                  className="text-base text-(--metal)"
                >
                  {card}
                </Title>
                <span
                  className={cn(
                    TONES[tone],
                    "grid w-full flex-1 place-items-center bg-radial from-(--tone)/20 to-transparent to-70%"
                  )}
                >
                  <span className="relative grid aspect-square w-full max-w-36 place-items-center">
                    <Halo className="absolute inset-0 size-full opacity-80 transition-[rotate] duration-700 ease-out group-enabled:group-hover:rotate-30 motion-reduce:transition-none" />
                    <Medallion tone={tone} className="size-[62%]">
                      <SignMark sign={sign} />
                    </Medallion>
                  </span>
                </span>
                <Title
                  as="span"
                  className="mt-2 grid min-h-[2lh] place-items-center text-base text-balance"
                >
                  {name}
                </Title>
                <span className="mt-1 min-h-[3lh] text-xs leading-snug text-pretty text-muted-foreground">
                  {gift}
                </span>
                <Gems
                  count={gems}
                  of={4}
                  tone={tone}
                  cut="diamond"
                  className="mt-3"
                />
                <Caption className="mt-1.5">{RARITY[gems - 1]}</Caption>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="mt-3 flex items-center gap-1.5 border-t border-(--metal)/35 pt-3">
        <Caption className="mr-1.5">Belt</Caption>
        {Array.from({ length: MOST }, (_, index) => {
          const boon = BOONS[taken[index]] as Boon | undefined
          return boon ? (
            <span key={index} title={boon.name}>
              <span className="sr-only">{boon.name}</span>
              <Medallion
                tone={boon.tone}
                className="size-8 animate-in duration-300 zoom-in-50 motion-reduce:animate-none"
              >
                <SignMark sign={boon.sign} />
              </Medallion>
            </span>
          ) : (
            <span
              key={index}
              aria-hidden
              className="size-8 rounded-full border border-dashed border-(--metal)/50"
            />
          )
        })}
      </div>
    </Frame>
  )
}
