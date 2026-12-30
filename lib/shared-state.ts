import { useSyncExternalStore } from "react"

/**
 * Like useState, but every copy of a component on the page shares the value. For
 * comparisons, where two copies stand side by side and have to look the same.
 */
export function createSharedState<T>(initial: T) {
  let value = initial
  const listeners = new Set<() => void>()
  const subscribe = (notify: () => void) => {
    listeners.add(notify)
    return () => listeners.delete(notify)
  }
  const set = (next: T) => {
    value = next
    listeners.forEach((notify) => notify())
  }
  return function useSharedState() {
    const current = useSyncExternalStore(
      subscribe,
      () => value,
      () => initial
    )
    return [current, set] as const
  }
}
