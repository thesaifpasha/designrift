"use client"

import { Rhinoceros } from "@/components/graphics/plates"
import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

import {
  Caption,
  Divider,
  Frame,
  GameButton,
  Gems,
  Halo,
  Star,
} from "./game-fantasy-parts"

interface Turn {
  says: string
  answers: { text: string; to: string; trust?: number }[]
}

const ASK_FOR_HELP = { text: "Will you fight at my side?", to: "help" }

/** Where the talk can go. `help` ends well only for friends. */
const TALK: Record<string, Turn> = {
  hello: {
    says: "Go on, look at me. Everybody looks first and asks later.",
    answers: [
      { text: "You can speak.", to: "speak" },
      { text: "That is fine armor.", to: "armor", trust: 1 },
      { text: "How do I get past Hollowtusk?", to: "tusk" },
    ],
  },
  speak: {
    says: "Since 1515. You are the first who waited for an answer.",
    answers: [
      { text: "Then tell me about yourself.", to: "armor", trust: 1 },
      { text: "What do you know about Hollowtusk?", to: "tusk" },
    ],
  },
  armor: {
    says: "The man who drew me never saw me. He gave me rivets and a second horn. I kept both.",
    answers: [
      { text: "They suit you.", to: "friend", trust: 1 },
      { text: "So they are not real?", to: "offended", trust: -1 },
    ],
  },
  offended: {
    says: "Real enough that the books copied them for two hundred years.",
    answers: [
      { text: "I meant no harm.", to: "friend", trust: 1 },
      { text: "Let us talk about Hollowtusk.", to: "tusk" },
    ],
  },
  friend: {
    says: "You have manners. That is rare this far north.",
    answers: [{ text: "What does Hollowtusk fear?", to: "fear" }, ASK_FOR_HELP],
  },
  tusk: {
    says: "An old quarrel of my family. He fell asleep in the ice and woke up in a bad mood.",
    answers: [
      { text: "What does he fear?", to: "fear" },
      { text: "I am sorry about your family.", to: "friend", trust: 1 },
      ASK_FOR_HELP,
    ],
  },
  fear: {
    says: "Fire. The sign of the Lion. And being called small.",
    answers: [
      { text: "Thank you, that helps.", to: "friend", trust: 1 },
      ASK_FOR_HELP,
    ],
  },
  yes: {
    says: "One charge, and then I go home. Call me when he roars.",
    answers: [],
  },
  no: {
    says: "For a stranger? Ask me again when we know each other.",
    answers: [
      { text: "Then let me begin again.", to: "hello" },
      { text: "Tell me about your armor.", to: "armor", trust: 1 },
    ],
  },
}
/** So much trust makes a friend. */
const FRIEND = 2
const MOST = 3

const START = { at: "hello", trust: 0, heard: [] as string[] }
const useTalk = createSharedState(START)

/** A talk with Dürer's Rhinoceros. What you say changes how it ends. */
export function Talk() {
  const [talk, setTalk] = useTalk()
  const { at, trust, heard } = talk
  const { says, answers } = TALK[at]

  return (
    <Frame
      caption="Met on the pass"
      title="The Rhinoceros"
      aside={
        <span className="flex flex-col items-end gap-1.5">
          <Caption>Trust</Caption>
          <span className="sr-only">
            {trust} of {MOST}
          </span>
          <Gems count={trust} of={MOST} tone="highlight" />
        </span>
      }
      className="h-full"
    >
      <div className="flex flex-1 flex-col items-center gap-4 text-center">
        <div className="relative size-44 shrink-0">
          <div className="absolute inset-[15%] overflow-hidden rounded-full bg-primary-3">
            {/* Only his head, which is far to the right on the sheet. */}
            <div className="absolute top-[-46%] left-[-184%] aspect-[1000/718] w-[285%]">
              <Rhinoceros credit="" />
            </div>
          </div>
          <Halo className="absolute inset-0 size-full" />
        </div>
        <div aria-live="polite" className="max-w-sm">
          <div
            key={at}
            className="animate-in space-y-1 duration-300 fade-in slide-in-from-bottom-1 motion-reduce:animate-none"
          >
            {heard.length > 0 && (
              <p className="text-xs text-pretty text-muted-foreground">
                You: {heard.at(-1)}
              </p>
            )}
            <p className="text-base leading-relaxed text-balance">{says}</p>
          </div>
        </div>
      </div>
      <Divider className="my-4" />
      <ul className="flex min-h-31 flex-col gap-1.5">
        {answers.map(({ text, to, trust: gain = 0 }) => (
          <li key={text}>
            <button
              type="button"
              onClick={() => {
                const next = Math.min(MOST, Math.max(0, trust + gain))
                const end = next >= FRIEND ? "yes" : "no"
                setTalk({
                  at: to === "help" ? end : to,
                  trust: next,
                  heard: [...heard, text],
                })
              }}
              className="group flex w-full press items-center gap-2.5 rounded-md border border-transparent px-2.5 py-2 text-left outline-none [--press:0.985] hover:border-(--metal) hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
            >
              <Star
                className={cn(
                  "size-3.5 shrink-0 text-(--metal) transition-[rotate] duration-300 ease-out group-hover:rotate-45 motion-reduce:transition-none",
                  heard.includes(text) && "opacity-35"
                )}
              />
              {text}
            </button>
          </li>
        ))}
        {answers.length === 0 && (
          <li className="flex items-center justify-between gap-3 rounded-md bg-accent px-3 py-2.5 text-accent-foreground">
            <span className="font-medium">
              The Rhinoceros will charge once for you.
            </span>
            <GameButton onClick={() => setTalk(START)}>Begin again</GameButton>
          </li>
        )}
      </ul>
    </Frame>
  )
}
