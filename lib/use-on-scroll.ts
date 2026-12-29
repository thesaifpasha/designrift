import { useEffect, useState } from "react"

/**
 * A yes or no that depends on where the page is scrolled to. Asked once per
 * frame, right before the browser lays the page out anyway, so it costs nothing
 * extra. Pass a function that stays the same between renders.
 */
export function useOnScroll(read: () => boolean): boolean {
  const [answer, setAnswer] = useState(false)

  useEffect(() => {
    let frame = 0
    const ask = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        setAnswer(read())
      })
    }
    ask()
    window.addEventListener("scroll", ask, { passive: true })
    window.addEventListener("resize", ask)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", ask)
      window.removeEventListener("resize", ask)
    }
  }, [read])

  return answer
}
