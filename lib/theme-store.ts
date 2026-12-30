"use client"

import { useSyncExternalStore } from "react"

import { sendRipple } from "@/lib/ascii-ripple"
import type { ThemeSpec } from "@/lib/engine/spec"
import { isGray } from "@/lib/is-gray"
import {
  DEFAULT_QUERY,
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  THEME_STYLE_ID,
} from "@/lib/site-theme"

interface SiteTheme {
  spec: ThemeSpec
  /** The spec as a query string, ready to append to any designrift URL. */
  query: string
}

interface StoredTheme extends SiteTheme {
  css: string
}

const DEFAULT: SiteTheme = { spec: DEFAULT_THEME, query: DEFAULT_QUERY }

/** Where on screen a change started, so the ripple can run out from there. */
export interface Origin {
  x: number
  y: number
}

const listeners = new Set<() => void>()
let current: SiteTheme | undefined
let latestRequest = 0

/** The theme this site is wearing right now. */
export function useSiteTheme(): ThemeSpec {
  return useSyncExternalStore(
    subscribe,
    () => readCurrent().spec,
    () => DEFAULT.spec
  )
}

/** The same theme, but right now. While React starts, the hook has the default. */
export const wornTheme = () => readCurrent().spec

/** The same theme as a query string, for links and commands. */
export function useSiteQuery(): string {
  return useSyncExternalStore(
    subscribe,
    () => readCurrent().query,
    () => DEFAULT.query
  )
}

/**
 * Repaints the whole site by swapping one <style> element. React never
 * re-renders for it, so nothing on the page restarts or stutters. `alongside`
 * changes something else in the same instant, such as light or dark mode.
 */
export async function applyTheme(
  spec: ThemeSpec,
  origin?: Origin,
  alongside?: () => void
) {
  const request = ++latestRequest
  // Split out on purpose: most visitors read first, so the color math stays
  // out of the initial download. warmUp() fetches it while the page is idle.
  const { createTheme, specToParams, toRuntimeCss } =
    await import("@/lib/engine/runtime")
  // A newer click or drag step already took over.
  if (request !== latestRequest) return

  const css = toRuntimeCss(createTheme(spec))
  current = { spec, query: specToParams(spec).toString() }
  store({ ...current, css })
  listeners.forEach((notify) => notify())
  reveal(() => {
    const style = document.getElementById(THEME_STYLE_ID)
    if (style) style.textContent = css
    alongside?.()
  }, origin)
}

/** Wears a preset nobody asked for. Black and white ones would be a letdown. */
export async function applyRandomPreset(origin?: Origin) {
  const { PRESETS } = await import("@/lib/engine/runtime")
  const { color } = readCurrent().spec
  const others = PRESETS.filter(
    ({ spec }) =>
      spec.color !== color && (spec.secondary || !isGray(spec.color))
  )
  const { spec } = others[Math.floor(Math.random() * others.length)]
  return applyTheme(spec, origin)
}

/** The theme that a query string describes, if it describes one. */
export async function readTheme(query: string): Promise<ThemeSpec | undefined> {
  if (!query) return undefined
  const { parseSpec } = await import("@/lib/engine/runtime")
  return parseSpec(new URLSearchParams(query)).spec
}

/** Downloads the engine ahead of the first click and refreshes a saved theme. */
export function warmUp() {
  const saved = readStored()
  if (saved) void applyTheme(saved.spec)
  else void import("@/lib/engine/runtime")
}

/**
 * Runs a visual change at once. With an origin, a ripple of characters in the
 * new colors then runs out from that point.
 *
 * This is not a view transition on purpose. Those freeze the page while the
 * browser photographs it, which swallowed every click for a second or more.
 */
export function reveal(change: () => void, origin?: Origin) {
  // Components fade their own colors. All of them at once would look like lag.
  const root = document.documentElement
  root.dataset.repainting = ""
  change()
  requestAnimationFrame(() =>
    requestAnimationFrame(() => delete root.dataset.repainting)
  )

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
  // A frame later, when the new colors are in place for it to pick up.
  if (origin && !calm) requestAnimationFrame(() => sendRipple(origin))
}

/** The center of whatever was clicked, also when it was clicked with a key. */
export function originOf(element: Element): Origin {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { x: left + width / 2, y: top + height / 2 }
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

function readCurrent(): SiteTheme {
  current ??= readStored() ?? DEFAULT
  return current
}

function readStored(): StoredTheme | undefined {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY)
    return value ? JSON.parse(value) : undefined
  } catch {
    return undefined
  }
}

function store(theme: StoredTheme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme))
  } catch {
    // Storage can be blocked. The theme still applies to this visit.
  }
}
