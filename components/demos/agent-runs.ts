/* What the Fernhill agent says and does. The engine is in use-agent-runs.ts. */

export type Block = { id: string } & (
  | { kind: "user"; text: string; files?: string[] }
  | { kind: "think"; text: string }
  | { kind: "plan"; steps: { title: string; until: string }[] }
  | { kind: "text"; text: string }
  | {
      kind: "tool"
      name: string
      input: Record<string, string | number>
      output: string
      failed?: boolean
    }
  | {
      kind: "helpers"
      helpers: { name: string; task: string; result: string; ticks: number }[]
    }
  | { kind: "diff"; file: string; removed: string[]; added: string[] }
  | { kind: "approval"; title: string; detail: string; declined: string }
)

export type Result = {
  title: string
  detail: string
  money: boolean
  /** Rows fill in once this block is over. */
  readyAfter: string
  /** Rows are settled once this block is over. */
  doneAfter: string
  pending: string
  settled: string
  rows: { label: string; detail: string; value: number }[]
}

export type RunState = "working" | "waiting" | "done" | "stopped"

export type Run = {
  id: string
  title: string
  blocks: Block[]
  /** The block being played, and how far into it we are. */
  at: number
  tick: number
  state: RunState
  /** Acts without asking first. */
  auto: boolean
  answer?: "approved" | "declined"
  result: Result
}

const mugs: Run = {
  id: "mugs",
  title: "Cracked mugs",
  at: 3,
  tick: 0,
  state: "working",
  auto: false,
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
        { title: "Match it to delivered orders", until: "orders" },
        { title: "Check stock, policy and emails", until: "helpers" },
        { title: "Fix the packing note", until: "diff" },
        { title: "Refund the customers", until: "refund" },
      ],
    },
    {
      id: "packing",
      kind: "tool",
      name: "packing.search",
      input: { product: "Stoneware mug", issue: "cracked" },
      output: "Batch 40, packed on October 9, 24 mugs",
    },
    {
      id: "carrier",
      kind: "tool",
      name: "carrier.claims",
      input: { batch: 40 },
      output: "No answer after 10 seconds",
      failed: true,
    },
    {
      id: "detour",
      kind: "text",
      text: "The carrier isn't answering, so I'm matching the batch against our own orders instead.",
    },
    {
      id: "orders",
      kind: "tool",
      name: "orders.match",
      input: { batch: 40, status: "delivered" },
      output: "6 orders with 14 mugs, $252 in total",
    },
    {
      id: "helpers",
      kind: "helpers",
      helpers: [
        {
          name: "Stock",
          task: "Counting what is left",
          result: "212 good mugs",
          ticks: 44,
        },
        {
          name: "Policy",
          task: "Reading the refund rules",
          result: "Full refund",
          ticks: 62,
        },
        {
          name: "Emails",
          task: "Writing to 6 customers",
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
      id: "approval",
      kind: "approval",
      title: "Refund 6 orders, $252 in total?",
      detail: "The money goes back to each card, with a short apology.",
      declined:
        "OK, no refunds. The list of orders and the drafts stay here, so you can send them yourself.",
    },
    {
      id: "refund",
      kind: "tool",
      name: "payments.refund",
      input: { orders: 6, amount: "$252" },
      output: "6 refunds sent",
    },
    {
      id: "end",
      kind: "text",
      text: "Done. Six customers have their money back and an apology, and the packing note is up to date. Ten mugs from batch 40 are still on the shelf. I'd look at those before they ship.",
    },
  ],
  result: {
    title: "Refund summary",
    detail: "6 orders, 14 mugs",
    money: true,
    readyAfter: "orders",
    doneAfter: "refund",
    pending: "Ready",
    settled: "Refunded",
    rows: [
      { label: "Kole Konopelski", detail: "4 mugs", value: 72 },
      { label: "Verona Boyer", detail: "3 mugs", value: 54 },
      { label: "Clair Beer", detail: "2 mugs", value: 36 },
      { label: "Deja Jones", detail: "2 mugs", value: 36 },
      { label: "Coty Miller", detail: "2 mugs", value: 36 },
      { label: "Myah Boyle", detail: "1 mug", value: 18 },
    ],
  },
}

const napkins: Run = {
  id: "napkins",
  title: "Restock linen napkins",
  at: 5,
  tick: 0,
  state: "waiting",
  auto: false,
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
      kind: "tool",
      name: "sales.read",
      input: { product: "Linen napkins", weeks: 4 },
      output: "36 sets sold, 5 left",
    },
    {
      id: "quote",
      kind: "tool",
      name: "supplier.quote",
      input: { supplier: "Porto linen", sets: 60 },
      output: "$18 a set, here by October 22",
    },
    {
      id: "approval",
      kind: "approval",
      title: "Order 60 sets for $1,080?",
      detail: "Porto linen delivers on October 22.",
      declined:
        "OK, I won't order. The quote is good until Friday if you change your mind.",
    },
    {
      id: "order",
      kind: "tool",
      name: "purchases.send",
      input: { sets: 60, amount: "$1,080" },
      output: "Order confirmed",
    },
    {
      id: "end",
      kind: "text",
      text: "Ordered. Sixty sets arrive on October 22. At the current pace you have enough for about two days until then, so I'd hide the product from the front page for now.",
    },
  ],
  result: {
    title: "Purchase order",
    detail: "60 sets from Porto linen",
    money: true,
    readyAfter: "quote",
    doneAfter: "order",
    pending: "Quoted",
    settled: "Ordered",
    rows: [
      { label: "Natural", detail: "24 sets", value: 432 },
      { label: "Moss", detail: "18 sets", value: 324 },
      { label: "Rust", detail: "18 sets", value: 324 },
    ],
  },
}

const inbox: Run = {
  id: "inbox",
  title: "Weekend questions",
  at: 4,
  tick: 0,
  state: "done",
  auto: true,
  blocks: [
    {
      id: "ask",
      kind: "user",
      text: "Answer what came in over the weekend. Leave anything unusual for us.",
    },
    {
      id: "read",
      kind: "tool",
      name: "inbox.read",
      input: { since: "Saturday" },
      output: "20 questions",
    },
    {
      id: "reply",
      kind: "tool",
      name: "inbox.reply",
      input: { questions: 18 },
      output: "18 answers sent",
    },
    {
      id: "end",
      kind: "text",
      text: "I answered 18 of 20 questions. Two are waiting for you: a wedding order for 40 napkins, and a shop in Oslo that wants to sell our bowls.",
    },
  ],
  result: {
    title: "Questions answered",
    detail: "18 of 20, by topic",
    money: false,
    readyAfter: "read",
    doneAfter: "reply",
    pending: "Reading",
    settled: "Answered",
    rows: [
      { label: "Delivery", detail: "Where is it?", value: 9 },
      { label: "Returns", detail: "How do I?", value: 4 },
      { label: "Care", detail: "Dishwasher?", value: 3 },
      { label: "Stock", detail: "Back when?", value: 2 },
    ],
  },
}

export const RUNS = [mugs, napkins, inbox]

/** A believable run for whatever was typed. */
export function newRun(
  id: string,
  text: string,
  files: string[],
  auto: boolean
): Run {
  return {
    id,
    title: text.length > 34 ? `${text.slice(0, 32).trimEnd()}…` : text,
    at: 1,
    tick: 0,
    state: "working",
    auto,
    blocks: [
      { id: "ask", kind: "user", text, files },
      {
        id: "think",
        kind: "think",
        text: "I will look at the last 30 days first, so the answer rests on real sales. Then I will write it up for the team.",
      },
      {
        id: "plan",
        kind: "plan",
        steps: [
          { title: "Read the last 30 days", until: "sales" },
          { title: "Compare and check", until: "helpers" },
          { title: "Share it with the team", until: "share" },
        ],
      },
      {
        id: "sales",
        kind: "tool",
        name: "sales.read",
        input: { days: 30, group: "product" },
        output: "5 products make up 43% of revenue",
      },
      {
        id: "helpers",
        kind: "helpers",
        helpers: [
          {
            name: "Trends",
            task: "Comparing with last month",
            result: "Up 11.6%",
            ticks: 40,
          },
          {
            name: "Stock",
            task: "Checking the shelves",
            result: "All in stock",
            ticks: 58,
          },
        ],
      },
      {
        id: "finding",
        kind: "text",
        text: "Paper globe lamps lead with $11,322, ahead of linen duvet covers. The full list is in the result. I can send it to the team now.",
      },
      {
        id: "approval",
        kind: "approval",
        title: "Send this to 8 people?",
        detail: "One message in the team channel, with the list attached.",
        declined: "OK, I'll keep it here. Tell me what to change.",
      },
      {
        id: "share",
        kind: "tool",
        name: "team.message",
        input: { people: 8 },
        output: "Sent",
      },
      {
        id: "end",
        kind: "text",
        text: "Sent. Give me the next task whenever you like.",
      },
    ],
    result: {
      title: "Best sellers",
      detail: "Last 30 days",
      money: true,
      readyAfter: "sales",
      doneAfter: "share",
      pending: "Checked",
      settled: "Shared",
      rows: [
        { label: "Paper globe lamp", detail: "153 sold", value: 11322 },
        { label: "Linen duvet cover", detail: "59 sold", value: 9912 },
        { label: "Enamel stockpot", detail: "83 sold", value: 7968 },
        { label: "Stoneware mug", detail: "378 sold", value: 6804 },
        { label: "Wool throw", detail: "46 sold", value: 5152 },
      ],
    },
  }
}
