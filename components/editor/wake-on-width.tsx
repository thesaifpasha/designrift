"use client"

import { useState, useSyncExternalStore } from "react"

/** Where Tailwind's `lg` begins, and everything below it. */
export const WIDE = "(width >= 64rem)"
export const NARROW = "(width < 64rem)"

/**
 * For what CSS hides on some screens. There it stays the plain HTML that the
 * server sent, until the window has the right width for the first time.
 *
 * A Suspense boundary could wait as well, but React sends large ones behind the
 * page, so on the other screens they would pop in late.
 */
export function WakeOnWidth({
  media,
  children,
}: {
  media: typeof WIDE | typeof NARROW
  children: React.ReactNode
}) {
  const fits = useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(media)
      query.addEventListener("change", notify)
      return () => query.removeEventListener("change", notify)
    },
    () => window.matchMedia(media).matches,
    // Also asked while React takes over the HTML, where the width is known.
    () => typeof window === "undefined" || window.matchMedia(media).matches
  )
  const [awake, setAwake] = useState(fits)
  if (fits && !awake) setAwake(true)

  return awake ? (
    <div className="contents">{children}</div>
  ) : (
    // React never looks inside HTML it was handed as a string, so it leaves
    // the server's alone and doesn't mind that this isn't the same.
    <div
      className="contents"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: "" }}
    />
  )
}
