"use client"

import {
  HeartIcon,
  PartyPopperIcon,
  SendIcon,
  ThumbsUpIcon,
} from "lucide-react"
import { useState } from "react"

import { Rating } from "@/components/reui/rating"
import { Bubble, BubbleContent, BubbleReactions } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { FOCUS, Slab, SOLID, Thumb } from "./kit-parts"
import { Initials } from "./parts"

const WORDS = ["Poor", "Fair", "Good", "Great", "Perfect"]

/** The stars pick the word. */
export function RatingTile() {
  const [stars, setStars] = useState(5)
  const [text, setText] = useState("The glaze is even better in person.")
  const [posted, setPosted] = useState(false)
  return (
    <Slab ground="secondary">
      <p className="headline text-6xl leading-none">{WORDS[stars - 1]}</p>
      <Rating
        aria-label="Rating"
        editable={!posted}
        rating={stars}
        onRatingChange={setStars}
        className="mt-3 -ml-0.5 [&_[data-slot=rating-star-empty]]:text-secondary-foreground/40 [&_[data-slot=rating-star-filled]]:fill-secondary-foreground [&_[data-slot=rating-star-filled]]:text-secondary-foreground [&_svg]:size-10 [&>div]:gap-1"
      />
      {posted ? (
        <blockquote className="mt-4 border-l-2 border-current pl-3 font-medium">
          {text || "No words, only stars."}
        </blockquote>
      ) : (
        <Textarea
          aria-label="Your review"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="mt-4 min-h-18 bg-background text-foreground dark:bg-background"
        />
      )}
      <Button
        onClick={() => setPosted(!posted)}
        className={cn("mt-3 w-full", SOLID)}
      >
        {posted ? "Edit the review" : "Post the review"}
      </Button>
    </Slab>
  )
}

const REACTIONS = [
  { name: "Heart", icon: HeartIcon, count: 2 },
  { name: "Thumbs up", icon: ThumbsUpIcon, count: 1 },
  { name: "Party", icon: PartyPopperIcon, count: 0 },
]

export function ReactionsTile() {
  const [mine, setMine] = useState(["Heart"])
  const [lines, setLines] = useState<string[]>([])
  const [text, setText] = useState("")
  return (
    <Slab ground="tint" className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2 font-medium">
        <Initials size="sm" className="bg-primary text-primary-foreground">
          {data.conversation.initials}
        </Initials>
        {data.conversation.customer}
      </div>
      <Bubble variant="outline" className="mb-4 max-w-[92%]">
        <BubbleContent>
          It arrived today, in one piece. Thank you, it looks wonderful.
        </BubbleContent>
        <BubbleReactions className="gap-0.5 ring-primary-3">
          {REACTIONS.map(({ name, icon: Icon, count }) => {
            const on = mine.includes(name)
            const total = count + (on ? 1 : 0)
            return (
              <button
                key={name}
                type="button"
                aria-label={`${name}, ${total}`}
                aria-pressed={on}
                onClick={() =>
                  setMine(
                    on ? mine.filter((one) => one !== name) : [...mine, name]
                  )
                }
                className={cn(
                  "flex h-6 press items-center gap-1 rounded-full px-1.5 text-xs font-medium tabular-nums [--press:0.9]",
                  FOCUS,
                  on
                    ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon aria-hidden className="size-3.5" />
                {total > 0 && total}
              </button>
            )
          })}
        </BubbleReactions>
      </Bubble>
      <Bubble align="end">
        <BubbleContent>Lovely to hear. Enjoy it.</BubbleContent>
      </Bubble>
      {lines.map((line, index) => (
        <Bubble
          key={index}
          align="end"
          className="transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none starting:translate-y-2 starting:opacity-0"
        >
          <BubbleContent>{line}</BubbleContent>
        </Bubble>
      ))}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!text.trim()) return
          setLines([...lines, text.trim()].slice(-2))
          setText("")
        }}
      >
        <InputGroup className="bg-background text-foreground dark:bg-background">
          <InputGroupInput
            aria-label="Message"
            placeholder="Write back"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="submit"
              variant="default"
              size="icon-xs"
              aria-label="Send"
              disabled={!text.trim()}
            >
              <SendIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </Slab>
  )
}

type Presence = "here" | "away" | "off"
const DOT: Record<Presence, string> = {
  here: "bg-success",
  away: "bg-warning",
  off: "bg-muted-foreground",
}
const PRESENCE: Record<Presence, string> = {
  here: "In the workshop",
  away: "Back at two",
  off: "Off today",
}
const SHIFT: Presence[] = [
  "here",
  "here",
  "here",
  "away",
  "here",
  "off",
  "here",
  "away",
]
const TINTS = [
  "bg-chart-1/30",
  "bg-chart-2/30",
  "bg-chart-3/30",
  "bg-chart-4/30",
  "bg-chart-5/30",
]

export function TeamTile() {
  const [active, setActive] = useState(2)
  const { name, role } = data.team[active]
  return (
    <Slab>
      <p className="flex items-end gap-2">
        <span className="headline text-6xl leading-[0.85]">
          {SHIFT.filter((presence) => presence === "here").length}
        </span>
        of {data.team.length} are here
      </p>
      <div
        role="group"
        aria-label="Team"
        className="mt-4 grid grid-cols-4 gap-2"
      >
        {data.team.map((person, index) => (
          <button
            key={person.name}
            type="button"
            aria-label={`${person.name}, ${PRESENCE[SHIFT[index]]}`}
            aria-pressed={index === active}
            onPointerEnter={() => setActive(index)}
            onClick={() => setActive(index)}
            className={cn(
              "relative aspect-square press rounded-full text-sm font-semibold ring-offset-2 ring-offset-card aria-pressed:ring-2 aria-pressed:ring-primary",
              TINTS[index % TINTS.length],
              FOCUS
            )}
          >
            {person.initials}
            <span
              aria-hidden
              className={cn(
                "absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-card",
                DOT[SHIFT[index]]
              )}
            />
          </button>
        ))}
      </div>
      <p className="mt-4 font-medium">{name}</p>
      <p className="text-muted-foreground">
        {role}. {PRESENCE[SHIFT[active]]}.
      </p>
    </Slab>
  )
}

/* Seven of the eight have voted. The last vote is yours. */
const OPTIONS = [
  { name: "Paper globe lamp", votes: 3 },
  { name: "Glazed bud vase", votes: 2 },
  { name: "Wool throw", votes: 2 },
]

export function PollTile() {
  const [vote, setVote] = useState<string | null>(null)
  const total = vote ? 8 : 7
  return (
    <Slab ground="tint">
      <h3 className="text-lg leading-tight font-semibold tracking-tight">
        What goes in the shop window?
      </h3>
      <div role="group" aria-label="Your vote" className="mt-3 grid gap-1.5">
        {OPTIONS.map(({ name, votes }) => {
          const mine = vote === name
          const share = (votes + (mine ? 1 : 0)) / total
          return (
            <button
              key={name}
              type="button"
              aria-pressed={mine}
              onClick={() => setVote(mine ? null : name)}
              className={cn(
                "flex w-full press items-center gap-2.5 rounded-lg p-1.5 text-left font-medium [--press:0.985] hover:bg-primary-4 active:bg-primary-5",
                FOCUS
              )}
            >
              <Thumb name={name} className="bg-card" />
              <span className="min-w-0 flex-1">
                <span className="flex justify-between gap-2">
                  <span className="truncate">{name}</span>
                  <span className="tabular-nums">
                    {Math.round(share * 100)}%
                  </span>
                </span>
                <span className="mt-1.5 block h-2.5 overflow-hidden rounded-sm bg-primary-5">
                  <span
                    className={cn(
                      "block h-full origin-left transition-transform duration-250 ease-in-out motion-reduce:transition-none",
                      mine ? "bg-primary" : "bg-primary-8"
                    )}
                    style={{ transform: `scaleX(${share})` }}
                  />
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs">
        {vote ? "8 votes, one is yours" : "7 votes, yours is missing"}
      </p>
    </Slab>
  )
}
