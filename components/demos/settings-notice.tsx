"use client"

import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import {
  type Channel,
  clockTime,
  fromMinutes,
  type Notifications,
  type Shop,
} from "./settings-data"
import { CHANNELS, type ShopNews } from "./settings-events"
import { Panel, Segments, ShopLogo } from "./settings-parts"

const OPTIONS = CHANNELS.map(({ id, label }) => ({ value: id, label }))

function EmailPreview({ news, shop }: { news: ShopNews; shop: Shop }) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-lg bg-card text-card-foreground">
      <div className="flex items-center gap-2.5 p-3">
        <ShopLogo shop={shop} className="size-9" />
        <p className="min-w-0">
          <span className="block truncate font-semibold">{news.title}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {shop.email}
          </span>
        </p>
      </div>
      <div className="grid min-h-28 flex-1 place-items-center bg-highlight">
        <ProductArt name={news.product} className="size-28" />
      </div>
      <p className="p-3">{news.text}</p>
    </div>
  )
}

function PhonePreview({
  news,
  shop,
  channel,
}: {
  news: ShopNews
  shop: Shop
  channel: "push" | "text"
}) {
  return (
    <div className="mx-auto -mb-4 flex w-full max-w-64 flex-1 flex-col overflow-hidden rounded-t-2xl border-6 border-b-0 border-invert bg-secondary px-2 pt-5 text-secondary-foreground">
      <p className="text-center headline text-6xl leading-none tabular-nums">
        9:41
      </p>
      <p className="mt-1 text-center text-xs font-medium">
        Thursday, October 15
      </p>
      <div className="mt-4 flex gap-2.5 rounded-lg bg-card p-2.5 text-card-foreground">
        {channel === "push" ? (
          <ShopLogo shop={shop} className="size-9" />
        ) : (
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-success text-xs font-semibold text-success-foreground">
            SMS
          </span>
        )}
        <p className="min-w-0 flex-1 text-xs">
          <span className="block font-semibold">
            {channel === "push" ? news.title : shop.name}
          </span>
          {channel === "push" ? news.text : `${news.title}. ${news.text}`}
        </p>
      </div>
      <ProductArt
        name={news.product}
        className="mx-auto mt-auto max-h-44 min-h-0 w-full flex-1 translate-y-[13.3%]"
      />
    </div>
  )
}

/** What lands on the owner's screen, for the event picked in the table. */
export function NoticePanel({
  news,
  channel,
  notifications: { events, quiet },
  shop,
  onChannelChange,
}: {
  news: ShopNews
  channel: Channel
  notifications: Notifications
  shop: Shop
  onChannelChange: (channel: Channel) => void
}) {
  const on = events[news.id][channel]
  return (
    <Panel
      spot="notice"
      className="flex flex-col gap-3 overflow-hidden border-primary-6 bg-primary-3 text-primary-12"
    >
      <Segments
        tone="tint"
        label="Preview"
        options={OPTIONS}
        value={channel}
        onValueChange={onChannelChange}
      />
      <p className="min-h-10 leading-snug">
        <span className="block font-semibold">{news.label}</span>
        {!on
          ? "Switched off. This is what you would get."
          : quiet.on && channel !== "email"
            ? `At night it waits until ${clockTime(fromMinutes(quiet.to))}.`
            : "Arrives right away."}
      </p>
      <div
        className={cn(
          "flex min-h-60 flex-1 flex-col transition-opacity",
          !on && "opacity-45"
        )}
      >
        {channel === "email" ? (
          <EmailPreview news={news} shop={shop} />
        ) : (
          <PhonePreview news={news} shop={shop} channel={channel} />
        )}
      </div>
    </Panel>
  )
}
