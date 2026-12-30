"use client"

import {
  LaptopIcon,
  type LucideIcon,
  MonitorIcon,
  SmartphoneIcon,
  TabletIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import type { Act, Entry, Session, SettingsState } from "./settings-live"
import { Panel } from "./settings-parts"
import { TwoStepPanel } from "./settings-two-step"

const DEVICES: Record<Session["kind"], LucideIcon> = {
  laptop: LaptopIcon,
  phone: SmartphoneIcon,
  tablet: TabletIcon,
  desktop: MonitorIcon,
}

function SessionCard({
  session: { device, place, seen, kind, here, strange },
  onEnd,
}: {
  session: Session
  onEnd: () => void
}) {
  const Icon = DEVICES[kind]
  return (
    <li
      className={cn(
        "flex min-w-0 flex-1 basis-full flex-col rounded-lg p-3 @sm:basis-2/5 @6xl:basis-1/5",
        strange
          ? "bg-warning text-warning-foreground"
          : here
            ? "bg-primary-3 text-primary-12"
            : "bg-muted text-foreground"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <Icon
          aria-hidden
          strokeWidth={1}
          className="-mt-2 -ml-1.5 size-20 shrink-0 @2xl:size-28"
        />
        {here ? (
          <span className="flex h-8 items-center text-xs font-medium">
            You are here
          </span>
        ) : (
          <Button
            size="sm"
            aria-label={`Sign out ${device}`}
            className={
              strange
                ? "bg-warning-foreground text-(color:--warning) hover:bg-warning-foreground/90 active:bg-warning-foreground/80"
                : "bg-card text-card-foreground hover:bg-accent-hover"
            }
            onClick={onEnd}
          >
            Sign out
          </Button>
        )}
      </div>
      <p className="mt-auto truncate pt-2 font-semibold">{device}</p>
      <p className="truncate text-xs">{place}</p>
      <p className="truncate text-xs">{seen}</p>
    </li>
  )
}

function SessionsPanel({ sessions, act }: { sessions: Session[]; act: Act }) {
  const others = sessions.length - 1
  return (
    <Panel spot="sessions" className="flex flex-col gap-3">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h4 className="font-semibold">Signed-in devices</h4>
        {others > 1 && (
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              act(
                (live) => ({
                  sessions: live.sessions.filter(({ here }) => here),
                }),
                { text: `Signed out ${others} devices`, kind: "safe" }
              )
            }
          >
            Sign out all others
          </Button>
        )}
      </div>
      <ul className="flex flex-1 flex-wrap gap-2">
        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            onEnd={() =>
              act(
                (live) => ({
                  sessions: live.sessions.filter(({ id }) => id !== session.id),
                }),
                { text: `Signed out: ${session.device}`, kind: "safe" }
              )
            }
          />
        ))}
      </ul>
    </Panel>
  )
}

const DOTS: Record<Entry["kind"], string> = {
  safe: "bg-success",
  change: "bg-primary",
  warn: "bg-warning",
}
const SHOWN = 7

/** Whatever you do in the settings shows up here. */
function ActivityPanel({ log }: { log: Entry[] }) {
  return (
    <Panel spot="activity" className="bg-secondary text-secondary-foreground">
      <h4 className="font-semibold">Activity</h4>
      <ol className="mt-4">
        {log.slice(0, SHOWN).map(({ id, text, who, when, kind }) => (
          <li
            key={id}
            className="group/entry flex gap-3 transition-[opacity,translate] duration-200 ease-out motion-safe:starting:-translate-y-2 motion-safe:starting:opacity-0"
          >
            <span aria-hidden className="flex flex-col items-center">
              <span
                className={cn(
                  "mt-0.5 size-4 shrink-0 rounded-full",
                  DOTS[kind]
                )}
              />
              <span className="mt-0.5 w-0.5 flex-1 bg-secondary-foreground/25 group-last/entry:hidden" />
            </span>
            <span className="min-w-0 pb-4">
              <span className="block leading-snug font-medium wrap-break-word">
                {text}
              </span>
              <span className="mt-0.5 block text-xs">
                {who}, {when}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  )
}

export function SecuritySection({ live, act }: SettingsState) {
  return (
    <div className="grid flex-1 gap-3 @2xl:grid-cols-[minmax(0,1fr)_18rem] @2xl:grid-rows-[auto_1fr] @6xl:grid-cols-[minmax(0,1fr)_22rem] @6xl:grid-rows-[1fr_auto]">
      <div className="grid @2xl:col-span-2 @6xl:col-span-1">
        <TwoStepPanel on={live.twoStep} act={act} />
      </div>
      <SessionsPanel sessions={live.sessions} act={act} />
      <div className="grid @6xl:col-start-2 @6xl:row-span-2 @6xl:row-start-1">
        <ActivityPanel log={live.log} />
      </div>
    </div>
  )
}
