"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { useGanttSelector, type GanttApi } from "@/components/reui/gantt/gantt"

import { addDays, DAY, isoDay, noon, NOW, type PlanEvent } from "./planner-data"
import { useReducedMotion } from "./use-reduced-motion"

/**
 * The weeks on screen and how wide one is. Phones show fewer, never thinner.
 * The chosen day sits `ahead` days left of the middle: the future needs room.
 */
export function timelineScale(width: number) {
  const small = width < 640
  const tree = small ? 92 : 132
  const pane = Math.max(0, width - tree)
  const week = Math.max(80, Math.floor(pane / 8.25))
  return {
    tree,
    week,
    ahead: small ? 2 : 5,
    days: Math.round((pane / week) * 7),
  }
}

/** The first and the last day on screen around a date. */
export function timelineDays(date: string, width: number) {
  const { days, ahead } = timelineScale(width)
  const half = Math.floor(days / 2)
  return [addDays(date, ahead - half), addDays(date, ahead + half)]
}

/** Weekends and today, drawn into the timeline so they scroll along. */
export function Marks({
  onViewport,
}: {
  onViewport: (viewport: HTMLElement | null) => void
}) {
  const [hosts, setHosts] = useState<(Element | null)[]>([])
  const pending = useGanttSelector((state) => state.datePending)
  const from = useGanttSelector((state) => +state.visibleRange.start)
  const to = useGanttSelector((state) => +state.visibleRange.end)
  const weeks = Math.round((to - from) / DAY / 7)
  const today = `${((NOW - from) / (to - from)) * 100}%`
  const [header, backdrop] = hosts
  const visible = NOW > from && NOW < to

  return (
    <>
      <span
        key={String(pending)}
        hidden
        ref={(marker) => {
          if (!marker || hosts[0]?.isConnected) return
          const pane = marker.parentElement?.querySelector<HTMLElement>(
            "[data-slot=gantt-timeline-pane]"
          )
          if (!pane) return
          setHosts([
            pane.querySelector("[data-slot=gantt-timeline-header]"),
            pane.querySelector("[data-slot=gantt-timeline-backdrop]"),
          ])
          onViewport(pane.querySelector("[data-slot=scroll-area-viewport]"))
        }}
      />
      {backdrop &&
        createPortal(
          <>
            {Array.from({ length: weeks }, (_, index) => (
              <span
                key={index}
                className="absolute inset-y-0 bg-muted/70 dark:bg-muted/40"
                style={{
                  left: `${((index + 5 / 7) / weeks) * 100}%`,
                  width: `${(2 / 7 / weeks) * 100}%`,
                }}
              />
            ))}
            {visible && (
              <span
                className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground"
                style={{ left: today }}
              />
            )}
          </>,
          backdrop
        )}
      {visible &&
        header &&
        createPortal(
          <span
            className="pointer-events-none absolute top-1.5 bottom-0 z-10 flex -translate-x-1/2 flex-col items-center"
            style={{ left: today }}
          >
            <span className="rounded-sm bg-foreground px-1.5 py-0.5 text-xs font-medium text-background">
              Today
            </span>
            <span className="w-0.5 flex-1 bg-foreground" />
          </span>,
          header
        )}
    </>
  )
}

/** Keeps the timeline and the chosen date together, whichever one moves. */
export function useTravel({
  api,
  viewport,
  date,
  width,
  onDateChange,
}: {
  api: React.RefObject<GanttApi<PlanEvent> | null>
  viewport: HTMLElement | null
  date: string
  width: number
  onDateChange: (date: string) => void
}) {
  const reduced = useReducedMotion()
  const { ahead } = timelineScale(width)
  const at = useRef({ date, width })
  // On our own way to a date, the days in between don't count.
  const travelling = useRef(false)

  useEffect(() => {
    const before = at.current
    if (!viewport || !api.current) return
    if (before.date === date && before.width === width) return
    at.current = { date, width }
    const { start, end } = api.current.getVisibleRange()
    const target = noon(addDays(date, ahead))
    if (target < start || target > end) return api.current.goTo(target)
    const share = (+target - +start) / (+end - +start)
    travelling.current = true
    viewport.scrollTo({
      left: share * viewport.scrollWidth - viewport.clientWidth / 2,
      behavior: reduced || before.width !== width ? "instant" : "smooth",
    })
  }, [api, viewport, date, width, ahead, reduced])

  useEffect(() => {
    if (!viewport) return
    const arrive = () => {
      travelling.current = false
    }
    const report = () => {
      if (travelling.current || !api.current) return
      const { start, end } = api.current.getVisibleRange()
      const share =
        (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth
      const day = addDays(
        isoDay(new Date(+start + share * (+end - +start))),
        -ahead
      )
      if (Math.abs(+noon(day) - +noon(at.current.date)) < 2 * DAY) return
      at.current.date = day
      onDateChange(day)
    }
    const gestures = ["wheel", "pointerdown", "touchstart", "scrollend"]
    gestures.forEach((name) =>
      viewport.addEventListener(name, arrive, { passive: true })
    )
    viewport.addEventListener("scroll", report, { passive: true })
    return () => {
      gestures.forEach((name) => viewport.removeEventListener(name, arrive))
      viewport.removeEventListener("scroll", report)
    }
  }, [api, viewport, ahead, onDateChange])
}

/** Once a held bar is lifted, the finger moves it and no longer scrolls. */
export function useHoldToDrag(viewport: HTMLElement | null) {
  useEffect(() => {
    if (!viewport) return
    const hold = (event: TouchEvent) => {
      if (document.body.classList.contains("gantt-dragging"))
        event.preventDefault()
    }
    viewport.addEventListener("touchmove", hold, { passive: false })
    return () => viewport.removeEventListener("touchmove", hold)
  }, [viewport])
}
