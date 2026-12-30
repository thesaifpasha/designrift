/* The run that plays when the demo opens. */

import type { Run } from "./agent-runs"
import {
  forecast,
  ITEMS,
  LAMP_WEEKS,
  salePrice,
  SUBSCRIBERS,
  type Sale,
} from "./agent-sale"
import { count, money, shortDate } from "./format"
import { data } from "./data"

const sale: Sale = {
  draft: "season",
  discount: 20,
  skipped: [],
  subject: "20% off every lamp, until October 22",
  brief: false,
}
const BEST_WEEK = Math.max(...LAMP_WEEKS)
const PLAN = forecast(sale.discount)

export const launch: Run = {
  id: "launch",
  title: "Launch the autumn lamp sale",
  art: "Paper globe lamp",
  at: 2,
  tick: 0,
  spent: 50,
  state: "working",
  queue: [],
  work: { kind: "sale", done: false, ...sale },
  ideas: [
    "Make it 30% off",
    "Try the dark banner",
    "Shorten the email",
    "Change the headline to Light up",
    "Leave out the candles",
    "Back to 20% off",
  ],
  blocks: [
    {
      id: "ask",
      kind: "user",
      text: "Launch the autumn lamp sale. It runs until October 22 and needs a page, new prices and an email.",
    },
    {
      id: "think",
      kind: "think",
      text: "It gets dark early now, so lamps are easy to sell. I will check what sold in the last four weeks, split the work, and show you everything before a customer sees it.",
    },
    {
      id: "plan",
      kind: "plan",
      steps: [
        { title: "Read the lamp sales", until: "sales" },
        { title: "Build the page", until: "helpers" },
        { title: "Draw three banners", until: "drafts" },
        { title: "Set new prices", until: "prices" },
        { title: "Write the email", until: "email" },
        { title: "Publish", until: "publish" },
      ],
      cues: [{ tick: 3, part: "banner", who: "Agent", tab: "page" }],
    },
    {
      id: "sales",
      kind: "tools",
      title: "Read the lamp sales",
      calls: [
        { name: "sales.read", output: "4 weeks, all lamps" },
        { name: "stock.count", output: "Enough for the sale" },
        { name: "calendar.check", output: "No other sale until Oct 22" },
      ],
      facts: LAMP_WEEKS.map((lamps, index) => ({
        label: `Week of ${shortDate(data.weekly.slice(-4)[index].week)}`,
        value: money(lamps),
        share: lamps / BEST_WEEK,
      })),
      cues: [{ tick: 6, part: "art", who: "Agent" }],
    },
    {
      id: "helpers",
      kind: "helpers",
      helpers: [
        {
          name: "Words",
          task: "Writing",
          result: "3 lines",
          ticks: 46,
        },
        {
          name: "Photos",
          task: "Placing",
          result: "4 products",
          ticks: 58,
        },
        {
          name: "Stock",
          task: "Counting",
          result: "All in stock",
          ticks: 70,
        },
      ],
      cues: [
        { tick: 1, part: "headline", who: "Words" },
        { tick: 5, part: "globe", who: "Photos" },
        { tick: 16, part: "brass", who: "Photos" },
        { tick: 20, part: "lead", who: "Words" },
        { tick: 24, part: "stock-globe", who: "Stock" },
        { tick: 28, part: "candles", who: "Photos" },
        { tick: 34, part: "stock-brass", who: "Stock" },
        { tick: 36, part: "button", who: "Words" },
        { tick: 40, part: "throw", who: "Photos" },
        { tick: 50, part: "stock-candles", who: "Stock" },
        { tick: 60, part: "stock-throw", who: "Stock" },
      ],
    },
    {
      id: "drafts",
      kind: "drafts",
      cues: [
        { tick: 2, part: "headline", who: "Agent", peek: "dark" },
        { tick: 20, part: "art", who: "Agent", peek: "stay" },
        { tick: 38, part: "headline", who: "Agent", peek: "season" },
      ],
    },
    {
      id: "prices",
      kind: "tools",
      title: "Set new prices",
      calls: [
        { name: "prices.read", output: "4 products" },
        { name: "prices.update", output: "Saved as a draft" },
      ],
      facts: ITEMS.map((item) => ({
        label: item.name,
        value: `${money(item.price)} to ${money(salePrice(item, sale))}`,
      })),
      cues: [
        { tick: 4, part: "price-globe", who: "Agent" },
        { tick: 12, part: "price-brass", who: "Agent" },
        { tick: 20, part: "price-candles", who: "Agent" },
        { tick: 28, part: "price-throw", who: "Agent" },
      ],
    },
    {
      id: "email",
      kind: "tools",
      title: "Write the email",
      calls: [
        { name: "email.draft", output: "Subject and four sentences" },
        { name: "audience.count", output: "2,480 subscribers" },
        { name: "email.check", output: "All links work" },
      ],
      cues: [
        { tick: 1, part: "subject", who: "Agent", tab: "email" },
        { tick: 12, part: "mail-banner", who: "Agent" },
        { tick: 24, part: "mail-text", who: "Agent" },
      ],
    },
    {
      id: "forecast",
      kind: "tools",
      title: "Work out what it earns",
      calls: [
        { name: "forecast.run", output: `${money(PLAN.revenue)} in 8 days` },
      ],
      facts: [
        { label: "Usual week and a day", value: money(PLAN.usual) },
        { label: "With the sale", value: money(PLAN.revenue) },
        { label: "Left after costs", value: money(PLAN.profit) },
      ],
      cues: [
        { tick: 1, part: "forecast", who: "Agent", tab: "numbers" },
        { tick: 16, part: "discount", who: "Agent" },
      ],
    },
    {
      id: "ready",
      kind: "text",
      text: "The page, the new prices and the email are ready. Nothing is public yet.",
      cues: [{ tick: 1, part: "banner", who: "Agent", tab: "page" }],
    },
    {
      id: "approval",
      kind: "approval",
      title: "Publish the sale?",
      detail: `The page goes live, the new prices apply and ${count(SUBSCRIBERS)} people get the email.`,
      yes: "Publish",
      declined:
        "OK, it stays a draft. Tell me what to change, and I will ask again when you are ready.",
    },
    {
      id: "publish",
      kind: "tools",
      title: "Publish",
      calls: [
        { name: "page.publish", output: "fernhill.shop/lamps" },
        { name: "prices.publish", output: "New prices apply" },
        { name: "email.send", output: "2,480 on their way" },
      ],
      change: { done: true },
      cues: [{ tick: 2, part: "address", who: "Agent", tab: "page" }],
    },
    {
      id: "end",
      kind: "text",
      text: "The sale is live. The email is on its way, and prices go back to normal on October 23. I will tell you if a lamp runs low.",
      alt: "It is live at fernhill.shop/lamps. The new prices apply and 2,480 emails went out. On October 23 everything returns to the old prices by itself.",
    },
  ],
}
