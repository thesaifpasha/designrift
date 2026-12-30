"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { AppearanceSection } from "./settings-appearance"
import { BillingSection } from "./settings-billing"
import { ConnectionsSection } from "./settings-connections"
import { DAYS, shopErrors } from "./settings-data"
import { useSettings } from "./settings-live"
import { type Go, SettingsNav } from "./settings-nav"
import { NotificationsSection } from "./settings-notifications"
import { SpotContext } from "./settings-parts"
import { SaveBar } from "./settings-save"
import { type SectionId, SECTIONS } from "./settings-sections"
import { SecuritySection } from "./settings-security"
import { ShopSection } from "./settings-shop"
import { TeamSection } from "./settings-team"
import { useReducedMotion } from "./use-reduced-motion"

const SPOT_FOR = 1600

export function SettingsDemo() {
  const settings = useSettings()
  const { draft, live, changes, total, save, discard } = settings
  const [section, setSection] = useState<SectionId>("shop")
  const [spot, setSpot] = useState<{ id: string } | null>(null)
  /* A new number starts the address fields over, so they forget or show errors. */
  const [round, setRound] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const errors = useMemo(() => shopErrors(draft.shop), [draft.shop])
  const problems = Object.keys(errors)

  const go: Go = (next, id) => {
    if (next !== section) {
      setSection(next)
      scroller.current?.scrollTo({ top: 0 })
    }
    setSpot(id ? { id } : null)
  }

  useEffect(() => {
    const box = scroller.current
    if (!spot || !box) return
    const panel = box.querySelector<HTMLElement>(`[data-spot="${spot.id}"]`)
    if (!panel) return
    panel.focus({ preventScroll: true })
    box.scrollTo({
      top:
        box.scrollTop +
        panel.getBoundingClientRect().top -
        box.getBoundingClientRect().top -
        12,
      behavior: reduced ? "auto" : "smooth",
    })
    const timer = setTimeout(() => setSpot(null), SPOT_FOR)
    return () => clearTimeout(timer)
  }, [spot, reduced])

  function showProblem() {
    setRound(round + 1)
    if (problems.includes("name")) return go("shop", "sign")
    const hours = DAYS.some((day) => problems.includes(day))
    go("shop", hours && problems.length === 1 ? "hours" : "details")
  }

  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <div className="flex h-full flex-col @4xl:flex-row">
        <SettingsNav
          section={section}
          changes={changes}
          shop={draft.shop}
          paused={live.paused}
          go={go}
        />
        <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
          <div
            ref={scroller}
            className={cn(
              "@container h-full overflow-y-auto p-3",
              total > 0 && "pb-22"
            )}
          >
            <SpotContext value={spot?.id ?? null}>
              <div
                key={section}
                className="flex min-h-full flex-col transition-[opacity,translate] duration-200 ease-out motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0"
              >
                <h3 className="sr-only">
                  {SECTIONS.find(({ id }) => id === section)?.label}
                </h3>
                {section === "shop" && (
                  <ShopSection {...settings} errors={errors} round={round} />
                )}
                {section === "team" && <TeamSection {...settings} go={go} />}
                {section === "billing" && <BillingSection {...settings} />}
                {section === "notifications" && (
                  <NotificationsSection {...settings} />
                )}
                {section === "appearance" && (
                  <AppearanceSection {...settings} />
                )}
                {section === "security" && <SecuritySection {...settings} />}
                {section === "connections" && (
                  <ConnectionsSection {...settings} />
                )}
              </div>
            </SpotContext>
          </div>
          <SaveBar
            total={total}
            problems={problems.length}
            onSave={save}
            onDiscard={() => {
              discard()
              setRound(round + 1)
            }}
            onShowProblem={showProblem}
          />
        </div>
      </div>
    </div>
  )
}
