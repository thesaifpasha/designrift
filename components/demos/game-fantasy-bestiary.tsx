"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Rhinoceros } from "@/components/graphics/plates"
import bones from "@/components/graphics/scenes/pass/bones.avif"
import outline from "@/components/graphics/scenes/pass/glow.avif"
import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

import {
  Caption,
  Divider,
  Frame,
  GameButton,
  Gems,
  Halo,
  Medallion,
  Title,
} from "./game-fantasy-parts"
import { SignMark, type Sign } from "./game-fantasy-signs"

interface Beast {
  name: string
  kind: string
  note: string
  /** Strength, armor and temper, from 0 to 5. */
  marks: [number, number, number]
  weakTo: Sign[]
  credit: string
  Picture: () => React.ReactNode
}

/** The skeleton from the scene of the fight. Both files hold three pictures in a row. */
function Skeleton() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-primary-12 [--metal-hi:var(--primary-6)] [--metal-lo:var(--primary-11)] [--metal:var(--primary-9)] dark:bg-primary-2">
      <Halo className="absolute w-[92%] max-w-80 opacity-70" />
      <div className="relative aspect-[788/890] h-[94%]">
        {[
          {
            file: outline,
            at: "100% 0",
            ink: "bg-primary-11 dark:bg-primary-1",
          },
          { file: bones, at: "50% 0", ink: "bg-primary-5 dark:bg-primary-11" },
          { file: bones, at: "50% 0", ink: "bg-primary-1 dark:bg-primary-12" },
        ].map(({ file, at, ink }) => (
          <div
            key={ink}
            aria-hidden
            style={{
              maskImage: `url(${file.src})`,
              maskSize: "300% 100%",
              maskPosition: at,
            }}
            className={cn("absolute inset-0 [mask-mode:luminance]", ink)}
          />
        ))}
      </div>
    </div>
  )
}

const BEASTS: Beast[] = [
  {
    name: "Rhinoceros",
    kind: "Wanderer",
    note: "The color of a speckled tortoise and as large as an elephant, only lower. Almost nothing gets through his plates. Sharpens his horn on stones, dislikes elephants and refuses to board ships.",
    marks: [4, 5, 2],
    weakTo: ["pisces"],
    credit: "Albrecht D\u00fcrer, 1515",
    Picture: () => <Rhinoceros credit="" />,
  },
  {
    name: "Hollowtusk",
    kind: "The Winter King",
    note: "Died with the last ice age and never accepted it. The fire in his ribs is not his own. When it flares up, he is about to charge, and that is the moment to strike.",
    marks: [5, 3, 5],
    weakTo: ["leo", "sagittarius"],
    credit: "Woolly mammoth, Smithsonian",
    Picture: Skeleton,
  },
]
const MARKS = ["Strength", "Armor", "Temper"]
/** Pages in the whole book, most of them still empty. */
const PAGES = 24

const usePage = createSharedState(1)

/** A book of beasts. Two pages are filled so far. */
export function Bestiary() {
  const [page, setPage] = usePage()
  const { name, kind, note, marks, weakTo, credit, Picture } = BEASTS[page]
  const turn = (by: number) =>
    setPage((page + by + BEASTS.length) % BEASTS.length)

  return (
    <Frame
      caption={`Bestiary, ${BEASTS.length} of ${PAGES}`}
      title={name}
      aside={
        <span className="flex gap-1">
          <GameButton
            aria-label="Page before"
            className="w-9 px-0"
            onClick={() => turn(-1)}
          >
            <ChevronLeftIcon className="size-4" />
          </GameButton>
          <GameButton
            aria-label="Next page"
            className="w-9 px-0"
            onClick={() => turn(1)}
          >
            <ChevronRightIcon className="size-4" />
          </GameButton>
        </span>
      }
      className="h-full"
    >
      <div
        key={page}
        className="flex min-h-0 flex-1 animate-in flex-col gap-4 duration-300 fade-in motion-reduce:animate-none"
      >
        <figure className="relative aspect-[1000/718] grow overflow-hidden rounded-md border border-(--metal)">
          <Picture />
          <figcaption className="absolute bottom-2 left-2 rounded-sm bg-popover px-2 py-1 text-xs text-popover-foreground">
            {credit}
          </figcaption>
        </figure>
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <Title as="p" className="text-base">
              {kind}
            </Title>
            <p className="mt-1 leading-relaxed text-pretty">{note}</p>
          </div>
          <div className="flex flex-col items-center gap-2 pt-1.5">
            <Caption>Fears</Caption>
            {weakTo.map((sign) => (
              <span key={sign}>
                <span className="sr-only">{sign}</span>
                <Medallion tone="primary" className="size-11">
                  <SignMark sign={sign} />
                </Medallion>
              </span>
            ))}
          </div>
        </div>
        <Divider />
        <dl className="flex gap-x-5">
          {MARKS.map((label, index) => (
            <div key={label}>
              <dt>
                <Caption>{label}</Caption>
              </dt>
              <dd className="mt-1.5">
                <span className="sr-only">{marks[index]} of 5</span>
                <Gems count={marks[index]} of={5} cut="diamond" />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Frame>
  )
}
