"use client"

import { useEffect, useId, useRef, useState } from "react"

import { useReducedMotion } from "@/components/demos/use-reduced-motion"

/**
 * Plays an ordinary Lottie file in the colors of the theme. The player and the
 * color math load only once there is something to play.
 */
export function Lottie({
  file,
  poster,
  original,
  className,
}: {
  file: object | undefined
  /** The frame to rest on when motion is reduced. */
  poster: number
  /** Keeps the colors in the file. */
  original?: boolean
  className?: string
}) {
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const [css, setCss] = useState("")
  const reduced = useReducedMotion()

  useEffect(() => {
    const container = box.current
    if (!file || !container) return
    let stop: (() => void) | undefined
    let gone = false

    void Promise.all([
      import("lottie-web/build/player/lottie_light"),
      import("@/lib/recolor"),
    ]).then(([{ default: lottie }, { recolorLottie }]) => {
      if (gone) return
      setCss(recolorLottie(file, `[data-lottie="${id}"]`))
      const player = lottie.loadAnimation({
        container,
        // The player writes into what it gets.
        animationData: structuredClone(file),
        autoplay: false,
      })
      if (reduced) player.goToAndStop(poster, true)
      const observer = new IntersectionObserver(([{ isIntersecting }]) => {
        if (reduced) return
        // Everybody follows the same clock, so two copies show the same frame.
        const seconds = (performance.now() / 1000) % player.getDuration()
        if (isIntersecting) player.goToAndPlay(seconds * 1000)
        else player.pause()
      })
      observer.observe(container)
      stop = () => {
        observer.disconnect()
        player.destroy()
      }
    })
    return () => {
      gone = true
      stop?.()
    }
  }, [file, poster, reduced, id])

  return (
    <div className={className}>
      {!original && <style>{css}</style>}
      <div ref={box} data-lottie={id} aria-hidden className="size-full" />
    </div>
  )
}
