/*
 * Weak devices get fewer pixels instead of fewer pictures. Every film on the page
 * reports here, and once too many pictures came late, all of them get smaller.
 */

/** Milliseconds between two pictures that count as late. */
const LATE = 30
/** So many late ones have to come together. A short hiccup means nothing. */
const TOO_MANY = 50
const SMALLEST = 0.5

let share = 1
let late = 0
let last = 0
const watchers = new Set<() => void>()

/** How much of the full resolution this device can keep up with. */
export const sharpness = () => share

export function watchSharpness(watcher: () => void) {
  watchers.add(watcher)
  return () => {
    watchers.delete(watcher)
  }
}

/** Every film calls this with the time of its picture. */
export function keepPace(now: number) {
  const gap = now - last
  // Several films share one picture of the screen, and a long gap was a pause.
  if (gap === 0) return
  last = now
  if (gap > 250 || share <= SMALLEST) return
  late = Math.max(0, late + (gap > LATE ? 1 : -1))
  if (late < TOO_MANY) return
  late = 0
  share = Math.max(SMALLEST, share * 0.7)
  watchers.forEach((watcher) => watcher())
}
