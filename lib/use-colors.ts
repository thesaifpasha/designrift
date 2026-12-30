import { useEffect, useMemo, useState } from "react"

import { useMode } from "@/lib/mode"
import { useSiteTheme } from "@/lib/theme-store"

/**
 * For whatever can't use the variables of the page itself, such as a canvas.
 * Returns something new each time the ones around an element have changed, so an
 * effect that depends on it can read them again.
 *
 * The store tells everybody first and swaps the stylesheet right after. By the
 * time an effect runs, the new colors are in place.
 */
export function useColors(ref: React.RefObject<Element | null>): object {
  const theme = useSiteTheme()
  const mode = useMode()
  const [around, setAround] = useState(0)

  // A part of the page can have a mode of its own, and that can change as well.
  useEffect(() => {
    const observer = new MutationObserver((changes) => {
      if (changes.some(({ target }) => target.contains(ref.current))) {
        setAround((count) => count + 1)
      }
    })
    observer.observe(document.body, {
      subtree: true,
      attributeFilter: ["data-mode"],
    })
    return () => observer.disconnect()
  }, [ref])

  return useMemo(() => ({ theme, mode, around }), [theme, mode, around])
}
