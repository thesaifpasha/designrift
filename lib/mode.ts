"use client"

import { useSyncExternalStore } from "react"

import { MODE_STORAGE_KEY, PREFERS_DARK } from "@/lib/site-theme"

/*
 * A script in theme-runtime.tsx puts the mode on <html> before the first paint.
 * After that nothing touches it until somebody switches, because every change
 * to <html> makes the browser style the whole page again.
 */
export type Mode = "light" | "dark"

const listeners = new Set<() => void>()

/** The mode on screen. Unknown on the server and while React takes over its HTML. */
export function useMode(): Mode | undefined {
  return useSyncExternalStore(subscribe, readMode, () => undefined)
}

/** Switches the site and remembers it. Wrap it in reveal() to do so without fading. */
export function setMode(mode: Mode) {
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode)
  } catch {
    // Storage can be blocked. The mode still applies to this visit.
  }
  show(mode)
}

function readMode(): Mode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

function show(mode: Mode) {
  if (mode === readMode()) return
  document.documentElement.classList.toggle("dark", mode === "dark")
  listeners.forEach((notify) => notify())
}

/** Follows the system until somebody chooses, and other tabs after that. */
function followOthers() {
  let chosen
  try {
    chosen = localStorage.getItem(MODE_STORAGE_KEY)
  } catch {
    // Nobody can look up a choice, so it stays as it is.
    return
  }
  if (chosen === "light" || chosen === "dark") show(chosen)
  else show(matchMedia(PREFERS_DARK).matches ? "dark" : "light")
}

function subscribe(notify: () => void) {
  if (listeners.size === 0) {
    matchMedia(PREFERS_DARK).addEventListener("change", followOthers)
    window.addEventListener("storage", followOthers)
    // Something may have changed since the script in the page ran.
    followOthers()
  }
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
    if (listeners.size > 0) return
    matchMedia(PREFERS_DARK).removeEventListener("change", followOthers)
    window.removeEventListener("storage", followOthers)
  }
}
