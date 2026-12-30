"use client"

import { CheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

import { BannerArt } from "./agent-banner"
import { DRAFT_IDS, DRAFTS, type DraftId } from "./agent-sale"
import { Mark, type Of } from "./agent-steps"

/** Three banners. The one you pick is on the page at once. */
export function DraftsBlock({
  draft,
  onPick,
}: {
  draft: DraftId
  onPick: (draft: DraftId) => void
}) {
  return (
    <section>
      <p className="text-sm">
        Three banners. I would take the first, but it is your shop.
      </p>
      <RadioGroup
        aria-label="Banner"
        value={draft}
        onValueChange={(value) => onPick(value as DraftId)}
        className="mt-3 flex gap-2"
      >
        {DRAFT_IDS.map((id) => (
          <label
            key={id}
            className={cn(
              "relative isolate block h-40 min-w-0 flex-1 press cursor-pointer overflow-hidden rounded-xl p-3 [--press:0.97] has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              id === draft
                ? "outline-2 outline-offset-2 outline-primary"
                : "hover:outline-2 hover:outline-offset-2 hover:outline-border-hover",
              DRAFTS[id].field
            )}
          >
            {/* In the corner, because focusing it lower would scroll the card. */}
            <span className="absolute top-0 left-0">
              <RadioGroupItem value={id} className="sr-only" />
            </span>
            <span className="absolute inset-x-1 top-0 -z-10 h-24">
              <BannerArt draft={id} />
            </span>
            <span className="flex h-full items-end">
              <span className="max-w-[4.2em] headline text-2xl leading-[0.9]">
                {DRAFTS[id].headline}
              </span>
            </span>
            {id === draft && (
              <span
                aria-hidden
                className="absolute top-2 left-2 grid size-6 place-items-center rounded-full bg-background text-foreground transition-[opacity,scale] duration-200 ease-out starting:scale-90 starting:opacity-0 motion-reduce:starting:scale-100"
              >
                <CheckIcon strokeWidth={3} className="size-3.5" />
              </span>
            )}
          </label>
        ))}
      </RadioGroup>
    </section>
  )
}

const ANSWERS = {
  approved: "You said yes",
  auto: "It acted alone",
  declined: "You said no",
}

/** The loudest moment of a run. Nothing goes on until somebody answers. */
export function ApprovalBlock({
  block,
  onAnswer,
}: {
  block: Of<"approval">
  onAnswer: (approved: boolean) => void
}) {
  const { answer } = block
  if (answer)
    return (
      <p className="flex items-center gap-2.5 rounded-xl border bg-card px-4 py-2.5 text-sm text-card-foreground">
        <Mark state={answer === "declined" ? "failed" : "done"} />
        <span className="min-w-0 flex-1 truncate font-medium">
          {block.title}
        </span>
        <span className="text-xs opacity-75">{ANSWERS[answer]}</span>
      </p>
    )
  return (
    <section className="rounded-xl bg-highlight p-5 text-sm text-highlight-foreground">
      <h4 className="headline text-5xl leading-[0.9]">{block.title}</h4>
      <p className="mt-3 max-w-prose font-medium">{block.detail}</p>
      <div className="mt-5 flex gap-2">
        <Button
          size="lg"
          onClick={() => onAnswer(true)}
          className="flex-1 bg-highlight-foreground px-5 text-highlight hover:bg-highlight-foreground/90 active:bg-highlight-foreground/80"
        >
          {block.yes}
        </Button>
        <Button
          size="lg"
          variant="ghost"
          onClick={() => onAnswer(false)}
          className="border-current/40 px-5 hover:bg-highlight-hover hover:text-highlight-foreground active:bg-highlight-active dark:hover:bg-highlight-hover"
        >
          Not yet
        </Button>
      </div>
    </section>
  )
}
