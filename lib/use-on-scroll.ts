import { useSyncExternalStore } from "react"

/**
 * A yes or no that depends on where the page is scrolled to. Renders only when
 * the answer changes. Pass a function that stays the same between renders.
 */
export function useOnScroll(read: () => boolean): boolean {
  return useSyncExternalStore(onScroll, read, () => false)
}

function onScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true })
  window.addEventListener("resize", notify)
  return () => {
    window.removeEventListener("scroll", notify)
    window.removeEventListener("resize", notify)
  }
}
