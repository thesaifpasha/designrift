import { useState, useSyncExternalStore } from "react"

/**
 * True once this visit is known to come from a link to `/editor#presets`. It
 * stays true, because the address loses the hash with the first change.
 */
export function usePresetsLink(): boolean {
  const linked = useSyncExternalStore(
    onHashChange,
    () => window.location.hash === "#presets",
    () => false
  )
  const [seen, setSeen] = useState(false)
  if (linked && !seen) setSeen(true)
  return seen
}

function onHashChange(notify: () => void) {
  window.addEventListener("hashchange", notify)
  return () => window.removeEventListener("hashchange", notify)
}
