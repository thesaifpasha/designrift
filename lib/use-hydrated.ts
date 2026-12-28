import { useSyncExternalStore } from "react"

/**
 * False on the server and while React takes over its HTML, then true. For
 * values only the browser knows, such as the saved light or dark mode.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
}
