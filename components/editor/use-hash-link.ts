import { useState, useSyncExternalStore } from "react"

/** What the address holds after the #, such as "video". */
export function useHash(): string {
  return useSyncExternalStore(
    onHashChange,
    () => window.location.hash.slice(1),
    () => ""
  )
}

/** Whether a link asked for something, even if the address has moved on since. */
export function useAskedFor(name: string): boolean {
  const hash = useHash()
  const [asked, setAsked] = useState(false)
  if (hash === name && !asked) setAsked(true)
  return asked
}

function onHashChange(notify: () => void) {
  window.addEventListener("hashchange", notify)
  return () => window.removeEventListener("hashchange", notify)
}
