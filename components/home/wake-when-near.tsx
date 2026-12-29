"use client"

import { Activity, use, useEffect, useRef, useState } from "react"

import { useHydrated } from "@/lib/use-hydrated"

const TOUCHES = ["pointerdown", "keydown", "click"]

/**
 * Leaves the HTML of a section as the server sent it until it comes near the
 * screen or is touched. So a visit starts at once instead of waiting for
 * everything further down, and what nobody scrolls to never costs anything.
 */
export function WakeWhenNear({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [alarm] = useState(createAlarm)

  useEffect(() => {
    const section = box.current
    if (!section) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) alarm.ring()
      },
      { rootMargin: "800px" }
    )
    observer.observe(section)
    // On the window, to hear of it before React does. React then wakes the
    // section on the spot, and the same press already works.
    const touched = ({ target }: Event) => {
      if (section.contains(target as Node)) alarm.ring()
    }
    for (const type of TOUCHES) window.addEventListener(type, touched, true)
    return () => {
      observer.disconnect()
      for (const type of TOUCHES) {
        window.removeEventListener(type, touched, true)
      }
    }
  }, [alarm])

  // Not Suspense: React sends the HTML of large ones behind the page, where it
  // stays hidden without JavaScript, and an update in there could hide it all.
  return (
    <div ref={box}>
      <Activity>
        <Sleeper until={alarm.rings}>{children}</Sleeper>
      </Activity>
    </div>
  )
}

/** While it waits, React keeps the HTML from the server on screen. */
function Sleeper({
  until,
  children,
}: {
  until: Promise<void>
  children: React.ReactNode
}) {
  // A page opened by a click has no such HTML, so there nothing sleeps.
  const hydrated = useHydrated()
  if (typeof window !== "undefined" && !hydrated) use(until)
  return children
}

function createAlarm() {
  let resolve = () => {}
  const rings = new Promise<void>((done) => {
    resolve = done
  })
  const ring = () => {
    // React looks at this first, and then doesn't wait for the promise.
    Object.assign(rings, { status: "fulfilled" })
    resolve()
  }
  return { rings, ring }
}
