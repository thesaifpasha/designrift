/* What the agent answers to a message inside a run, and what it changes. */

import { productIn } from "./agent-other-runs"
import type { Block, Change, Cue, Run } from "./agent-runs"
import { DRAFTS, forecast, ITEMS, salePrice, type DraftId } from "./agent-sale"
import { money } from "./format"

type Reply = {
  text: string
  /** What "Try again" says. */
  alt: string
  change?: Change
  /** The tool it uses before it answers. */
  call: [title: string, name: string, output: string]
  cues?: Cue[]
}

const DRAFT_WORDS: [RegExp, DraftId][] = [
  [/dark|night|six/, "dark"],
  [/stay|warm|cozy|blanket|third/, "stay"],
  [/season|first/, "season"],
]
const PAGE = "page" as const

function saleReply(text: string, run: Run): Reply | undefined {
  if (run.work.kind !== "sale") return
  const { work } = run
  const asked = text.toLowerCase()
  const where = work.done ? "on the live page" : "on the page and in the email"

  const headline = /headline (?:to|:)\s*(.+)$/i.exec(text)?.[1].slice(0, 24)
  if (headline)
    return {
      text: `The banner now says "${headline}", ${where}.`,
      alt: `Changed. "${headline}" is ${where} now.`,
      call: ["Change the headline", "page.update", headline],
      change: { headline },
      cues: [{ tick: 1, part: "headline", who: "Words", tab: PAGE }],
    }

  // "Take 30% off the mugs" is another sale, so it gets its own run.
  const product = productIn(text)
  const ours = !product || ITEMS.some(({ name }) => name === product)
  const percent = /(\d+)\s*(?:%|percent)/.exec(asked)?.[1]
  if (percent && ours) {
    const discount = Math.min(40, Math.max(5, Number(percent)))
    const next = { ...work, discount }
    const { revenue, profit } = forecast(discount)
    return {
      text: `Every lamp is ${discount}% off now, so the paper globe costs ${money(salePrice(ITEMS[0], next))}. I expect ${money(revenue)}, with ${money(profit)} left after costs.`,
      alt: `Done, ${discount}% off. The page and the forecast use the new prices. After costs that leaves ${money(profit)}.`,
      call: ["Set new prices", "prices.update", `${discount}% off 2 lamps`],
      change: {
        discount,
        subject: `${discount}% off every lamp, until October 22`,
      },
      cues: [
        { tick: 1, part: "price-globe", who: "Agent", tab: PAGE },
        { tick: 14, part: "price-brass", who: "Agent" },
      ],
    }
  }

  const draft = DRAFT_WORDS.find(([word]) => word.test(asked))?.[1]
  if (draft && /\b(?:banner|draft|try|use)\b/.test(asked))
    return {
      text: `Here is "${DRAFTS[draft].headline}", ${where}.`,
      alt: `Swapped. "${DRAFTS[draft].headline}" is ${where} now, and the other drafts are still in the chat.`,
      call: ["Swap the banner", "page.update", DRAFTS[draft].headline],
      change: {
        draft,
        headline: undefined,
        skipped: work.skipped.filter((id) => id !== "banner"),
      },
      cues: [{ tick: 1, part: "banner", who: "Agent", tab: PAGE }],
    }

  if (/email/.test(asked) && /short|brief|long/.test(asked)) {
    if (work.done)
      return {
        text: "The email is out already, so I can't change it.",
        alt: "That one can't be changed any more. It went to 2,480 people when you published.",
        call: ["Look up the email", "email.status", "Sent"],
        cues: [{ tick: 1, part: "subject", who: "Agent", tab: "email" }],
      }
    const brief = !/long/.test(asked)
    return {
      text: brief
        ? "The email is down to two sentences."
        : "The email has its four sentences back.",
      alt: "Done. You can read the new version under Email.",
      call: [
        "Edit the email",
        "email.draft",
        brief ? "2 sentences" : "4 sentences",
      ],
      change: { brief },
      cues: [{ tick: 1, part: "mail-text", who: "Words", tab: "email" }],
    }
  }

  const item = ITEMS.find(({ id }) => asked.includes(id.replace(/s$/, "")))
  if (item && /leave|without|remove|skip|take/.test(asked))
    return {
      text: `${item.name} stays at ${money(item.price)}. You can bring the lower price back under Changes.`,
      alt: `Done. ${item.name} keeps its old price, ${money(item.price)}.`,
      call: ["Undo a price", "prices.update", money(item.price)],
      change: { skipped: [...new Set([...work.skipped, item.id])] },
      cues: [{ tick: 1, part: `price-${item.id}`, who: "Agent", tab: PAGE }],
    }
}

function orderReply(text: string): Reply {
  const asked = text.toLowerCase()
  if (/pick|collect/.test(asked))
    return {
      text: "Yes. It waits for you at the city depot tomorrow from 9. Please bring the order number.",
      alt: "Sure. The depot keeps it for you tomorrow from 9. They only need the number, FH-14683.",
      call: ["Asked the carrier", "carrier.change", "Pickup at the depot"],
      change: { slot: "for pickup", note: "Hold at the depot" },
    }
  if (/after|evening|later|five|six|time/.test(asked))
    return {
      text: "That works. The driver comes tomorrow between 5 and 7 in the evening.",
      alt: "Yes. I moved it to the evening tour, so expect the driver between 5 and 7 tomorrow.",
      call: ["Asked the carrier", "carrier.change", "Evening tour is free"],
      change: { slot: "after five" },
    }
  if (/morning|noon|early/.test(asked))
    return {
      text: "Morning it is. The parcel comes tomorrow before noon.",
      alt: "It is on the morning tour now and arrives tomorrow before noon.",
      call: ["Asked the carrier", "carrier.change", "Morning tour is free"],
      change: { slot: "before noon" },
    }
  if (/card|birthday|gift|wrap/.test(asked))
    return {
      text: "Happy to. The depot adds a birthday card to the parcel. It costs you nothing.",
      alt: "Done. There will be a birthday card on top of the parcel, on us.",
      call: ["Asked the depot", "depot.note", "Card added"],
      change: { card: "Happy birthday" },
    }
  if (/where|now|track/.test(asked))
    return {
      text: "It has been at the depot in your city since 7 this morning. It goes on the van tomorrow.",
      alt: "Your parcel is at the city depot. Tomorrow it goes on the van to you.",
      call: ["Looked up the parcel", "carrier.track", "At the city depot"],
    }
  if (/neighbo|door|leave|porch/.test(asked))
    return {
      text: "Noted. The driver leaves it by the door if nobody opens, and you get a text.",
      alt: "OK, by the door it is. You get a text as soon as it is there.",
      call: ["Left a note", "carrier.note", "Leave by the door"],
      change: { note: "Leave by the door" },
    }
  if (/refund|cancel|money|broken/.test(asked))
    return {
      text: "I can't decide that alone, so I asked Rozella from support. She writes to you today.",
      alt: "That needs a person. Rozella from support has your message and answers today.",
      call: ["Asked a person", "team.message", "Rozella VonRueden"],
    }
  if (/thank|great|perfect/.test(asked))
    return {
      text: "You're welcome. Enjoy the birthday.",
      alt: "Gladly. Have a good Saturday.",
      call: ["Read the message", "inbox.read", "Nothing to do"],
    }
  return {
    text: "Thanks. I added that to order FH-14683, and someone on the team will read it today.",
    alt: "Got it. Your message is on order FH-14683 now, and the team answers today.",
    call: ["Wrote it down", "orders.note", "Saved on FH-14683"],
  }
}

const MORE: Record<string, [RegExp, Reply][]> = {
  refund: [
    [
      /^who\b|affected|which customers/,
      {
        text: "Kole, Verona, Clair, Deja, Coty and Myah. Kole had the most, four mugs. Point at a name in the result to see which ones.",
        alt: "Six customers with 14 mugs: Kole 4, Verona 3, Clair, Deja and Coty 2 each, Myah 1.",
        call: ["Read the list", "orders.match", "6 customers"],
      },
    ],
    [
      /voucher|gift card/,
      {
        text: "Each apology now comes with a $10 voucher for the next order.",
        alt: "Done. That is six vouchers, $60 at most, on top of the $252.",
        call: ["Edit the emails", "email.draft", "6 vouchers added"],
      },
    ],
    [
      /other ten|other mugs|on the shelf|the rest/,
      {
        text: "Ten mugs of batch 40 are still here. I put them on hold until Charlie has checked them.",
        alt: "They are on hold. Charlie from packing checks all ten before any of them ships.",
        call: ["Hold the rest", "stock.hold", "10 mugs"],
      },
    ],
  ],
  purchase: [
    [
      /how long|(?:they|it) last|enough for/,
      {
        text: "You sell about nine sets a week, so 60 sets last until early December.",
        alt: "Until early December. Point at the bars in the result to see any day.",
        call: ["Check the pace", "sales.read", "9 sets a week"],
      },
    ],
    [
      /when (?:do|will|does)|arrive|where are/,
      {
        text: "On Thursday, October 22. The mill has confirmed it.",
        alt: "One week from today, on October 22.",
        call: ["Ask the mill", "supplier.status", "On time"],
      },
    ],
  ],
}

function replyTo(text: string, run: Run): Reply | undefined {
  const asked = text.toLowerCase()
  if (run.work.kind === "sale") return saleReply(text, run)
  if (run.work.kind === "order") return orderReply(text)
  return MORE[run.work.kind]?.find(([words]) => words.test(asked))?.[1]
}

export const ASK_AGAIN = "Ask me again"

/** The blocks that answer a message, or nothing if it is a task of its own. */
export function answerTo(text: string, id: string, run: Run): Block[] | null {
  if (run.refused && /again|after all|go ahead/i.test(text))
    return run.refused.map((block) => ({ ...block, id: `${id}-${block.id}` }))
  const reply = replyTo(text, run)
  if (!reply) return null
  const [title, name, output] = reply.call
  return [
    {
      id: `${id}-call`,
      kind: "tools",
      title,
      calls: [{ name, output }],
      change: reply.change,
      cues: reply.cues,
    },
    { id: `${id}-text`, kind: "text", text: reply.text, alt: reply.alt },
  ]
}

/** Next messages to offer. What was said once doesn't come back. */
export function ideasFor({ ideas, blocks, queue, refused, work }: Run) {
  const said = [...blocks, ...queue].map((entry) =>
    "text" in entry ? entry.text : ""
  )
  const pointless = (idea: string) =>
    work.kind === "sale" &&
    (idea.includes(`${work.discount}%`) ||
      (work.done && idea.includes("email")))
  const open = ideas.filter((idea) => !said.includes(idea) && !pointless(idea))
  return (refused ? [ASK_AGAIN, ...open] : open).slice(0, 3)
}
