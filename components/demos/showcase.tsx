"use client"

import { useState } from "react"

import { AgentTile } from "./showcase-agent"
import { CalendarTile, type SaleDays } from "./showcase-calendar"
import { ChatTile, HeatTile, LampTile } from "./showcase-play"
import {
  ActionsTile,
  CategoryTile,
  ChannelTile,
  ControlsTile,
  PlanTile,
  RevenueTile,
  ReviewTile,
  SaleTile,
  TrackerTile,
} from "./showcase-tiles"

/*
 * Three blocks: figures on the left, the agent in the middle, orders on the
 * right. They sit side by side from 1360px and stack below that. On a phone
 * the blocks dissolve into one column, where the strongest tiles come first.
 */
const column = "contents @2xl:flex @2xl:min-w-0 @2xl:flex-col @2xl:gap-3"

/** Fernhill in small pieces. Every tile wears the theme and answers to you. */
export function ShowcaseDemo({
  still,
}: {
  /** Holds everything that moves by itself. Clicks still work. */
  still?: boolean
}) {
  const [sale, setSale] = useState<SaleDays>(["2026-10-14", "2026-10-22"])

  return (
    <div
      data-still={still || undefined}
      className="@container h-full w-full overflow-hidden bg-background text-foreground"
    >
      <div className="h-full overflow-y-auto pt-[var(--hero-inset,0px)] pb-[var(--dock,0px)]">
        <h2 className="sr-only">Fernhill at a glance</h2>
        {/* While the page is still arriving, a phone would show the calendar, and
            then push it down for the agent. So everything but the first tile waits
            for the last one. */}
        <div className="flex min-h-full flex-col gap-3 p-3 @max-2xl:not-has-data-end:*:invisible @2xl:grid @2xl:grid-cols-2 @6xl:grid-cols-4 @6xl:p-4 @min-[85rem]:grid-cols-5">
          <div className="contents @2xl:col-span-2 @2xl:grid @2xl:grid-cols-2 @2xl:grid-rows-[1fr_auto] @2xl:gap-3">
            <RevenueTile className="visible -order-3 min-h-46 @2xl:order-0 @2xl:col-span-2" />
            <div className={column}>
              <CalendarTile range={sale} onRangeChange={setSale} />
              <ChannelTile />
              <ActionsTile />
            </div>
            <div className={column}>
              <PlanTile />
              <ControlsTile className="flex-1" />
              <ReviewTile />
            </div>
          </div>
          <div className="contents @2xl:col-span-2 @2xl:flex @2xl:flex-col @2xl:gap-3">
            <AgentTile still={still} className="-order-2 flex-1 @2xl:order-0" />
            <div className="contents @2xl:grid @2xl:grid-cols-2 @2xl:gap-3">
              <CategoryTile />
              <LampTile />
            </div>
          </div>
          <div className="contents @2xl:col-span-2 @2xl:grid @2xl:grid-cols-2 @2xl:gap-3 @6xl:col-span-4 @6xl:grid-cols-4 @min-[85rem]:col-span-1 @min-[85rem]:flex @min-[85rem]:flex-col">
            <SaleTile
              range={sale}
              className="-order-1 min-h-48 flex-1 @2xl:order-0"
            />
            <TrackerTile className="min-h-48" />
            <HeatTile />
            <ChatTile still={still} />
          </div>
          <span data-end hidden />
        </div>
      </div>
    </div>
  )
}
