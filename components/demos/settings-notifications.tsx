"use client"

import {
  BellIcon,
  type LucideIcon,
  MailIcon,
  MessageSquareIcon,
} from "lucide-react"
import { useState } from "react"

import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import type { Channel, EventId, Notifications } from "./settings-data"
import { CHANNELS, EVENTS } from "./settings-events"
import type { SettingsState } from "./settings-live"
import { NoticePanel } from "./settings-notice"
import { Panel } from "./settings-parts"
import { QuietPanel } from "./settings-quiet"

type Events = Notifications["events"]

const ICONS: Record<Channel, LucideIcon> = {
  email: MailIcon,
  push: BellIcon,
  text: MessageSquareIcon,
}

const perDay = (events: Events, channel: Channel) =>
  EVENTS.reduce(
    (sum, { id, daily }) => sum + (events[id][channel] ? daily : 0),
    0
  )

/** Counts what the table below lets through. */
function VolumePanel({ events }: { events: Events }) {
  const shares = CHANNELS.map((channel) => ({
    ...channel,
    daily: perDay(events, channel.id),
  }))
  const total = shares.reduce((sum, { daily }) => sum + daily, 0)
  return (
    <Panel
      spot="volume"
      className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 bg-secondary text-secondary-foreground @2xl:p-5"
    >
      <div>
        <h4 className="font-medium">Messages on a normal day</h4>
        <p className="mt-1 headline text-7xl leading-none tabular-nums @2xl:text-8xl">
          {Math.round(total)}
        </p>
      </div>
      <ul className="flex h-24 min-w-40 flex-1 items-end gap-2 @2xl:max-w-60 @6xl:max-w-lg">
        {shares.map(({ id, label, fill, daily }) => (
          <li key={id} className="flex h-full flex-1 flex-col gap-1 text-xs">
            <span className="relative flex-1 overflow-hidden rounded-sm">
              <span
                className={cn(
                  "absolute inset-0 origin-bottom transition-transform duration-250 ease-in-out motion-reduce:transition-none",
                  fill
                )}
                style={{
                  /* Never quite empty, so a bar that is off can be seen. */
                  transform: `scaleY(${total ? Math.max(0.04, daily / total) : 0.04})`,
                }}
              />
            </span>
            <span className="flex justify-between font-medium">
              {label}
              <span className="tabular-nums">{Math.round(daily)}</span>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

const columns =
  "grid grid-cols-[minmax(0,1fr)_repeat(3,3.25rem)_2rem] items-center gap-x-1.5 @md:grid-cols-[minmax(0,1fr)_repeat(3,5.25rem)_2.5rem] @md:gap-x-2 @5xl:grid-cols-[minmax(0,1fr)_repeat(3,9rem)_2.5rem]"

function MatrixPanel({
  events,
  picked,
  onPick,
  onChange,
}: {
  events: Events
  picked: EventId
  onPick: (event: EventId, channel?: Channel) => void
  onChange: (events: Events) => void
}) {
  const setColumn = (channel: Channel, on: boolean) =>
    onChange(
      EVENTS.reduce(
        (all, { id }) => ({ ...all, [id]: { ...all[id], [channel]: on } }),
        events
      )
    )
  return (
    <Panel spot="matrix" className="flex flex-col gap-2">
      <div className={cn(columns, "pb-1 text-xs font-medium")}>
        <h4 className="text-sm font-semibold">Tell me about</h4>
        {CHANNELS.map(({ id, label }) => (
          <div
            key={id}
            className="flex flex-col items-center gap-1.5 @md:flex-row @md:justify-between @md:px-1"
          >
            <span aria-hidden>{label}</span>
            <Switch
              aria-label={`${label} for every event`}
              checked={EVENTS.every((event) => events[event.id][id])}
              onCheckedChange={(on) => setColumn(id, on)}
            />
          </div>
        ))}
        <span className="self-end text-right @md:self-center">All</span>
      </div>
      {EVENTS.map((event) => {
        const row = events[event.id]
        return (
          <div key={event.id} className={cn(columns, "min-h-11 flex-auto")}>
            <button
              type="button"
              aria-pressed={picked === event.id}
              onClick={() => onPick(event.id)}
              className="press self-stretch rounded-md px-2.5 py-1 text-left leading-tight font-medium outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-accent aria-pressed:text-accent-foreground"
            >
              {event.label}
              <span className="block text-xs font-normal text-muted-foreground">
                {event.often}
              </span>
            </button>
            {CHANNELS.map(({ id, label, fill }) => {
              const Icon = ICONS[id]
              return (
                <button
                  key={id}
                  type="button"
                  role="switch"
                  aria-checked={row[id]}
                  aria-label={`${event.label} by ${label.toLowerCase()}`}
                  onClick={() => {
                    onPick(event.id, id)
                    onChange({
                      ...events,
                      [event.id]: { ...row, [id]: !row[id] },
                    })
                  }}
                  className={cn(
                    "grid min-h-11 press place-items-center self-stretch rounded-md outline-none hover:opacity-85 focus-visible:ring-3 focus-visible:ring-ring/50",
                    row[id] ? fill : "bg-muted text-muted-foreground"
                  )}
                >
                  <Icon className={cn("size-5", !row[id] && "opacity-50")} />
                </button>
              )
            })}
            <Switch
              className="justify-self-end"
              aria-label={`Every channel for ${event.label.toLowerCase()}`}
              checked={CHANNELS.every(({ id }) => row[id])}
              onCheckedChange={(on) => {
                onPick(event.id)
                onChange({
                  ...events,
                  [event.id]: { email: on, push: on, text: on },
                })
              }}
            />
          </div>
        )
      })}
    </Panel>
  )
}

export function NotificationsSection({ draft, change }: SettingsState) {
  const { notifications, shop } = draft
  const [picked, setPicked] = useState<{ event: EventId; channel: Channel }>({
    event: "order",
    channel: "push",
  })
  const news = EVENTS.find(({ id }) => id === picked.event) ?? EVENTS[0]
  return (
    <div className="grid flex-1 gap-3 @2xl:grid-cols-[minmax(0,1fr)_18rem] @2xl:grid-rows-[auto_minmax(0,1fr)] @6xl:grid-cols-[minmax(0,1fr)_24rem]">
      <VolumePanel events={notifications.events} />
      <MatrixPanel
        events={notifications.events}
        picked={picked.event}
        onPick={(event, channel = picked.channel) =>
          setPicked({ event, channel })
        }
        onChange={(events) => change("notifications", { events })}
      />
      <div className="grid gap-3 @2xl:col-start-2 @2xl:row-span-2 @2xl:row-start-1 @2xl:grid-rows-[1.3fr_1fr]">
        <NoticePanel
          news={news}
          channel={picked.channel}
          notifications={notifications}
          shop={shop}
          onChannelChange={(channel) => setPicked({ ...picked, channel })}
        />
        <QuietPanel
          quiet={notifications.quiet}
          onChange={(quiet) => change("notifications", { quiet })}
        />
      </div>
    </div>
  )
}
