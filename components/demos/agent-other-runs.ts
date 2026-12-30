/* The runs that wait in the list, and the one that starts when you type. */

import { PRODUCT_NAMES } from "@/components/graphics/products"

import type { Message, Run } from "./agent-runs"
import { data } from "./data"
import { money } from "./format"

export const mugs: Run = {
  id: "mugs",
  title: "Cracked mugs",
  art: "Stoneware mug",
  at: 9,
  tick: 0,
  spent: 870,
  state: "waiting",
  queue: [],
  work: { kind: "refund", done: false },
  ideas: ["Who is affected?", "Add a $10 voucher", "What about the other ten?"],
  blocks: [
    {
      id: "ask",
      kind: "user",
      text: "Three customers say their stoneware mugs arrived cracked. Find out how many are affected and make it right.",
      files: ["complaints.pdf"],
    },
    {
      id: "think",
      kind: "think",
      text: "All three parcels left on the same day, so the batch is a better lead than the customers. I will start with the packing log and match it to delivered orders. Refunds move money, so I will ask before I send them.",
    },
    {
      id: "plan",
      kind: "plan",
      steps: [
        { title: "Find the bad batch", until: "packing" },
        { title: "Match it to orders", until: "orders" },
        { title: "Check stock, policy, emails", until: "helpers" },
        { title: "Fix the packing note", until: "diff" },
        { title: "Refund the customers", until: "refund" },
      ],
    },
    {
      id: "packing",
      kind: "tools",
      title: "Find the bad batch",
      calls: [
        { name: "packing.search", output: "Batch 40, packed on October 9" },
        {
          name: "carrier.claims",
          output: "No answer after 10 seconds",
          failed: true,
        },
      ],
    },
    {
      id: "detour",
      kind: "text",
      text: "The carrier isn't answering, so I'm matching the batch against our own orders instead.",
    },
    {
      id: "orders",
      kind: "tools",
      title: "Match it to orders",
      calls: [{ name: "orders.match", output: "6 orders" }],
      facts: [
        { label: "Mugs in batch 40", value: "24", share: 1 },
        { label: "Arrived cracked", value: "14", share: 14 / 24 },
        { label: "Still on the shelf", value: "10", share: 10 / 24 },
      ],
    },
    {
      id: "helpers",
      kind: "helpers",
      helpers: [
        {
          name: "Stock",
          task: "Counting",
          result: "212 good mugs",
          ticks: 44,
        },
        {
          name: "Policy",
          task: "Reading",
          result: "Full refund",
          ticks: 62,
        },
        {
          name: "Emails",
          task: "Writing",
          result: "6 drafts",
          ticks: 84,
        },
      ],
    },
    {
      id: "diff",
      kind: "diff",
      file: "packing-notes.md",
      removed: ["Wrap mugs in one sheet of paper."],
      added: [
        "Wrap each mug in two sheets of paper.",
        "Put cardboard between the rows.",
      ],
    },
    {
      id: "ready",
      kind: "text",
      text: "The packing note is fixed and six apologies are written. The refunds are next.",
    },
    {
      id: "approval",
      kind: "approval",
      title: "Refund $252?",
      detail:
        "Six customers get the price of 14 mugs back on their cards, with a short apology.",
      yes: "Refund",
      declined:
        "OK, no refunds. The list of orders and the drafts stay here, so you can send them yourself.",
    },
    {
      id: "refund",
      kind: "tools",
      title: "Refund the customers",
      calls: [
        { name: "payments.refund", output: "6 refunds, $252" },
        { name: "email.send", output: "6 apologies" },
      ],
      change: { done: true },
    },
    {
      id: "end",
      kind: "text",
      text: "Done. Six customers have their money back and an apology, and the packing note is up to date. Ten mugs from batch 40 are still on the shelf. I'd look at those before they ship.",
      alt: "All six refunds went through, $252 in total. The new packing note asks for two sheets of paper per mug. Please check the ten mugs of batch 40 that haven't shipped.",
    },
  ],
}

const { conversation } = data
const [question, answer, thanks, neighbor] = conversation.messages

export const support: Run = {
  id: "support",
  title: "Where is my order?",
  art: "Ribbed pasta bowl",
  at: 5,
  tick: 0,
  spent: 95,
  state: "done",
  queue: [],
  guest: conversation.customer,
  work: {
    kind: "order",
    done: false,
    slot: "before noon",
    note: "Try next door first",
    card: "",
  },
  ideas: [
    "Can it come after five?",
    "Where is it right now?",
    "Can you add a birthday card?",
    "I would rather pick it up",
  ],
  blocks: [
    { id: question.id, kind: "user", text: question.text },
    {
      id: "steps",
      kind: "tools",
      title: "Looked up the parcel",
      calls: conversation.steps.map(({ id, time }) => ({
        name: id === "order" ? "orders.find" : "carrier.track",
        output: `${id === "order" ? conversation.order : "At the city depot"}, ${time}`,
      })),
    },
    { id: answer.id, kind: "text", text: answer.text },
    { id: thanks.id, kind: "user", text: thanks.text },
    {
      id: neighbor.id,
      kind: "text",
      text: neighbor.text,
      alt: "Of course. The driver now has a note to ring next door if nobody opens, and you get a text once the parcel is there.",
    },
  ],
}

export const napkins: Run = {
  id: "napkins",
  title: "Restock linen napkins",
  art: "Linen napkins, set of 4",
  at: 9,
  tick: 0,
  spent: 410,
  state: "done",
  queue: [],
  work: { kind: "purchase", done: true },
  ideas: ["How long will they last?", "When do they arrive?"],
  blocks: [
    {
      id: "ask",
      kind: "user",
      text: "We are almost out of linen napkins. Order more before the weekend.",
    },
    {
      id: "think",
      kind: "think",
      text: "The last four weeks tell me how many to buy. Sixty sets should last until December without filling the shelf.",
    },
    {
      id: "plan",
      kind: "plan",
      steps: [
        { title: "Check how fast they sell", until: "sales" },
        { title: "Get a price", until: "quote" },
        { title: "Place the order", until: "order" },
      ],
    },
    {
      id: "sales",
      kind: "tools",
      title: "Check how fast they sell",
      calls: [
        { name: "sales.read", output: "36 sets in 4 weeks" },
        { name: "stock.count", output: "5 sets left" },
      ],
    },
    {
      id: "quote",
      kind: "tools",
      title: "Get a price",
      calls: [{ name: "supplier.quote", output: "$18 a set, Porto linen" }],
      facts: [
        { label: "Plain", value: "24 sets", share: 1 },
        { label: "Striped", value: "18 sets", share: 0.75 },
        { label: "Checked", value: "18 sets", share: 0.75 },
      ],
    },
    {
      id: "ready",
      kind: "text",
      text: "Porto linen can deliver on October 22, one week from today.",
    },
    {
      id: "approval",
      kind: "approval",
      title: "Order 60 sets?",
      detail: "$1,080 from the buying budget. They arrive on October 22.",
      yes: "Order",
      declined:
        "OK, I won't order. The quote is good until Friday if you change your mind.",
      answer: "approved",
    },
    {
      id: "order",
      kind: "tools",
      title: "Place the order",
      calls: [{ name: "purchases.send", output: "Confirmed, $1,080" }],
    },
    {
      id: "end",
      kind: "text",
      text: "Ordered. Sixty sets arrive on October 22. The five on the shelf last about four days, so there will be a short gap.",
      alt: "The order is confirmed: 60 sets for $1,080, here on October 22. You sell about nine sets a week, so the shelf will be empty for a few days before that.",
    },
  ],
}

const words = (text: string) => text.toLowerCase().match(/[a-z]{4,}/g) ?? []

/** The product a task talks about, if there is one. */
export function productIn(text: string) {
  const asked = words(text).map((word) => word.replace(/s$/, ""))
  return PRODUCT_NAMES.find((name) =>
    words(name).some((word) => asked.includes(word.replace(/s$/, "")))
  )
}

const TOP = data.topProducts[0]
const TOP_TOTAL = data.topProducts.reduce(
  (sum, { revenue }) => sum + revenue,
  0
)

/** A believable run for whatever was typed. */
export function newRun({ id, text, files }: Message): Run {
  const product = productIn(text)
  const orders = data.orders.filter((order) => order.product === product)
  const finding = product
    ? `${product} is the main item in ${orders.length} of the last ${data.orders.length} orders. The latest one came from ${orders[0].customer}. The list is in the result, and I can send it to the team now.`
    : `${TOP.name}s lead with ${money(TOP.revenue)} in 30 days, ahead of linen duvet covers. The full list is in the result, and I can send it to the team now.`
  return {
    id,
    title: text.length > 40 ? `${text.slice(0, 38).trimEnd()}…` : text,
    art: product ?? TOP.name,
    at: 1,
    tick: 0,
    spent: 0,
    state: "working",
    queue: [],
    work: { kind: "report", done: false, product },
    ideas: product
      ? ["Show me the best sellers", "How are the lamps doing?"]
      : ["How are the mugs doing?", "How are the bowls doing?"],
    blocks: [
      { id: "ask", kind: "user", text, files },
      {
        id: "think",
        kind: "think",
        text: product
          ? `This is about the ${product.toLowerCase()}. I will look at recent orders first, so the answer rests on real sales.`
          : "I will look at the last 30 days first, so the answer rests on real sales. Then I will write it up for the team.",
      },
      {
        id: "plan",
        kind: "plan",
        steps: [
          { title: "Read the sales", until: "sales" },
          { title: "Compare and check", until: "helpers" },
          { title: "Share it with the team", until: "share" },
        ],
      },
      {
        id: "sales",
        kind: "tools",
        title: "Read the sales",
        calls: product
          ? [
              { name: "orders.read", output: `${data.orders.length} orders` },
              { name: "orders.filter", output: `${orders.length} with it` },
            ]
          : [
              { name: "sales.read", output: "Last 30 days" },
              { name: "sales.rank", output: `Top 5: ${money(TOP_TOTAL)}` },
            ],
      },
      {
        id: "helpers",
        kind: "helpers",
        helpers: [
          {
            name: "Trends",
            task: "Comparing",
            result: "Shop is up 11.6%",
            ticks: 40,
          },
          {
            name: "Stock",
            task: "Counting",
            result: "In stock",
            ticks: 58,
          },
        ],
      },
      { id: "finding", kind: "text", text: finding },
      {
        id: "approval",
        kind: "approval",
        title: "Send it to the team?",
        detail: `One message to ${data.team.length} people, with the list attached.`,
        yes: "Send",
        declined: "OK, I'll keep it here. Tell me what to change.",
      },
      {
        id: "share",
        kind: "tools",
        title: "Share it with the team",
        calls: [{ name: "team.message", output: `${data.team.length} people` }],
        change: { done: true },
      },
      {
        id: "end",
        kind: "text",
        text: "Sent. Give me the next task whenever you like.",
        alt: "The team has it. What should I do next?",
      },
    ],
  }
}
