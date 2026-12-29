"use client"

import { Suspense, useEffect, useRef, useState } from "react"

/** Mounts its children once they are about to scroll into view. */
export function WhenNear({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    if (!box.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: "600px" }
    )
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} className={className}>
      {/* Their code may still be on its way, and nothing else waits for it. */}
      {near && <Suspense>{children}</Suspense>}
    </div>
  )
}
