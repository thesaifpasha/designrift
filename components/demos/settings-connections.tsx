"use client"

import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

import { HubPanel, type Service, SERVICES, STATE_NAME } from "./settings-hub"
import { KeysPanels } from "./settings-keys"
import type {
  Act,
  ServiceId,
  ServiceState,
  SettingsState,
} from "./settings-live"
import { Panel } from "./settings-parts"

const LOOK: Record<ServiceState, { panel: string; button: string }> = {
  on: {
    panel: "border-primary bg-primary text-primary-foreground",
    button:
      "bg-primary-foreground text-(color:--primary) hover:bg-primary-foreground/90 active:bg-primary-foreground/80",
  },
  broken: {
    panel: "border-warning bg-warning text-warning-foreground",
    button:
      "bg-warning-foreground text-(color:--warning) hover:bg-warning-foreground/90 active:bg-warning-foreground/80",
  },
  off: {
    panel: "bg-accent text-accent-foreground",
    button: "hover:bg-primary-hover active:bg-primary-active",
  },
}
const ACTION: Record<ServiceState, string> = {
  on: "Disconnect",
  broken: "Sign in again",
  off: "Connect",
}
const CONNECTING = 1100

function ServicePanel({
  service,
  state,
  act,
}: {
  service: Service
  state: ServiceState
  act: Act
}) {
  const [busy, setBusy] = useState(false)
  const { id, name, icon: Icon } = service
  const { text, facts } = (state === "broken" && service.problem) || service

  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => {
      setBusy(false)
      act(({ services }) => ({ services: { ...services, [id]: "on" } }), {
        text: `Connected ${name}`,
        kind: "change",
      })
    }, CONNECTING)
    return () => clearTimeout(timer)
  }, [busy, act, id, name])

  return (
    <Panel
      spot="service"
      className={cn(
        "flex flex-col gap-4 transition-colors @2xl:p-5",
        LOOK[state].panel
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium">
          {service.what}
          <span className="block">{STATE_NAME[state]}</span>
        </p>
        <Icon
          aria-hidden
          strokeWidth={1}
          className="-mt-3 -mr-2 size-28 @6xl:size-44"
        />
      </div>
      <h4 className="mt-auto headline text-5xl leading-none">{name}</h4>
      <p className="min-h-15">{text}</p>
      {state !== "off" && (
        <dl className="border-t border-current/30">
          {facts.map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-3 border-b border-current/30 py-2"
            >
              <dt>{label}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Button
        disabled={busy}
        className={cn("w-full", LOOK[state].button)}
        onClick={() => {
          if (state !== "on") return setBusy(true)
          act(({ services }) => ({ services: { ...services, [id]: "off" } }), {
            text: `Disconnected ${name}`,
            kind: "warn",
          })
        }}
      >
        {busy && <Spinner data-icon="inline-start" />}
        {busy ? "Connecting" : ACTION[state]}
      </Button>
    </Panel>
  )
}

export function ConnectionsSection({
  draft: { shop },
  live,
  act,
}: SettingsState) {
  /* Starts with the one that needs help. */
  const [picked, setPicked] = useState<ServiceId>("books")
  const service = SERVICES.find(({ id }) => id === picked) ?? SERVICES[0]
  return (
    <div className="grid flex-1 gap-3 @2xl:grid-cols-[minmax(0,1fr)_18rem] @2xl:grid-rows-[minmax(29rem,1fr)_auto] @6xl:grid-cols-[minmax(0,1fr)_20rem_24rem] @6xl:grid-rows-[1fr_auto]">
      <div className="grid @6xl:row-span-2">
        <HubPanel
          shop={shop}
          services={live.services}
          picked={picked}
          onPick={setPicked}
        />
      </div>
      <div className="grid @6xl:row-span-2">
        <ServicePanel
          key={picked}
          service={service}
          state={live.services[picked]}
          act={act}
        />
      </div>
      <div className="grid gap-3 @2xl:col-span-2 @2xl:grid-cols-[17rem_minmax(0,1fr)] @6xl:col-span-1 @6xl:row-span-2 @6xl:grid-cols-1 @6xl:grid-rows-[auto_1fr]">
        <KeysPanels keys={live.keys} act={act} />
      </div>
    </div>
  )
}
