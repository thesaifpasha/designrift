"use client"

import { useEffect, useEffectEvent, useState } from "react"

import type { ThemeSpec } from "@/lib/engine/spec"
import { readTheme } from "@/lib/theme-store"

import { isSame } from "./history"
import type { ThemeFacts } from "./theme-facts"

declare global {
  interface Window {
    /** About the theme in the address, from the server. See app/editor/page.tsx. */
    linkedTheme?: ThemeFacts
  }
}

const URL_DELAY_MS = 250

/**
 * Reads the theme in the address, then keeps the address up to date. It draws
 * nothing. As a component of its own, it can remember where it is without
 * rendering the whole editor again.
 */
export function Address({
  spec,
  facts,
  onRead,
}: {
  spec: ThemeSpec
  facts: ThemeFacts
  /** Gets the theme from the address, if it holds one, on every visit. */
  onRead: (linked?: ThemeSpec, facts?: ThemeFacts) => void
}) {
  const [read, setRead] = useState(false)

  const arrive = useEffectEvent((linked?: ThemeSpec, facts?: ThemeFacts) => {
    onRead(linked, facts)
    setRead(true)
  })

  // Next.js keeps the editor alive while other pages are open, so this runs on
  // every visit.
  useEffect(() => {
    let gone = false
    // After a page load, there is no need to wait for the engine.
    const sent = window.linkedTheme
    void (async () => {
      const linked = sent?.spec ?? (await readTheme(window.location.search))
      if (!gone) arrive(linked, sent)
    })()
    return () => {
      gone = true
      // On the next visit, the address may hold another theme.
      delete window.linkedTheme
      setRead(false)
    }
  }, [])

  // The address follows the theme, but never before it has been read.
  const query = read && isSame(facts.spec, spec) ? facts.query : null
  useEffect(() => {
    if (query === null || window.location.search.slice(1) === query) return
    const timer = setTimeout(() => {
      window.history.replaceState(null, "", `?${query}${window.location.hash}`)
    }, URL_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  // On a page load with a theme in the address, the controls stay unseen until
  // they show its values. Two frames later those are drawn, so nothing fades.
  const settled = query !== null
  useEffect(() => {
    if (!settled) return
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        delete document.documentElement.dataset.unread
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [settled])

  return null
}
