import { createTexture, type Texture } from "../gl"

const FRAMES_PER_SECOND = 30
/** In seconds. Less than this nobody sees, and every correction costs a jump. */
const LONGEST_LAG = 0.15
const LONGEST_REST = 0.25

export interface Player {
  film: Texture
  /** Brings the video to this moment, and the picture that is there to the shader. */
  show: (time: number) => void
  /** Resolves when the moment that was shown last has arrived, if it has not yet. */
  settle: () => Promise<void> | undefined
}

const now = () => performance.now() / 1000

/** A phone that saves power lets nothing play before somebody touches it. */
const isForbidden = (error: DOMException) => error.name === "NotAllowedError"

/** Waits for the first picture. No gesture is needed, as there is no sound. */
async function load(source: string) {
  const video = document.createElement("video")
  video.muted = true
  video.playsInline = true
  video.loop = true
  video.preload = "auto"
  const ready = new Promise<void>((resolve, reject) => {
    video.onloadeddata = () => resolve()
    video.onerror = () => reject(new Error("The film did not load"))
  })
  video.src = source
  // An iPhone reads nothing before it has to play or to seek.
  video.play().catch((error: DOMException) => {
    if (isForbidden(error)) video.currentTime = 0.01
  })
  await ready
  video.pause()
  return video
}

/**
 * Follows a clock that is not its own. A steady clock lets the video play, which is
 * smooth and cheap. For all other times it stops and looks for the exact picture.
 */
export async function createPlayer(
  source: string,
  length: number
): Promise<Player> {
  const video = await load(source)
  const film = createTexture(video, { mipmaps: true })
  let asked = 0
  let askedAt = -Infinity
  /** Which picture the shader has, counted from the start. */
  let uploaded = -1
  let canPlay = true
  let seekedAt = 0
  /** How long a jump takes, so the next one can aim ahead. */
  let delay = 0
  let rest = 0
  let waiting: (() => void)[] = []

  const frameOf = (time: number) => Math.floor(time * FRAMES_PER_SECOND + 0.001)
  /** The middle of a picture, where no rounding can hit its neighbor. */
  const middleOf = (time: number) => (frameOf(time) + 0.5) / FRAMES_PER_SECOND
  /** The short way around the loop. */
  const distance = (time: number) => {
    const ahead = (((video.currentTime - time) % length) + length) % length
    return Math.min(ahead, length - ahead)
  }
  const isThere = () =>
    !video.seeking && distance(middleOf(asked)) < 0.5 / FRAMES_PER_SECOND

  const seek = (time: number) => {
    // One at a time, or a slow phone would never finish any.
    if (video.seeking) return
    seekedAt = now()
    video.currentTime = time % length
  }

  const stop = () => {
    video.pause()
    if (!isThere()) seek(middleOf(asked))
  }

  const follow = () => {
    if (!canPlay) return stop()
    if (video.paused) {
      video.play().catch((error: DOMException) => {
        // Then it gets single pictures instead.
        if (isForbidden(error)) canPlay = false
      })
    }
    if (distance(asked) > LONGEST_LAG) seek(asked + delay)
  }

  video.onseeked = () => {
    uploaded = -1
    delay = Math.min(0.5, now() - seekedAt)
    if (!video.paused) return
    // Somebody asked for another moment in the meantime.
    if (!isThere()) return seek(middleOf(asked))
    waiting.forEach((resolve) => resolve())
    waiting = []
  }

  return {
    film,
    show(time) {
      const passed = now() - askedAt
      const step = (((time - asked) % length) + length) % length
      askedAt = now()
      // Several screens ask for the same moment.
      if (step > 0 || passed === Infinity) {
        asked = time
        if (passed < LONGEST_REST && Math.abs(step - passed) < 0.1) follow()
        else stop()
      }
      clearTimeout(rest)
      rest = window.setTimeout(() => video.pause(), LONGEST_REST * 1000)
      const frame = frameOf(video.currentTime)
      if (video.seeking || frame === uploaded) return
      uploaded = frame
      film.update()
    },
    settle() {
      stop()
      if (!isThere()) return new Promise((resolve) => waiting.push(resolve))
      return uploaded === frameOf(asked) ? undefined : Promise.resolve()
    },
  }
}
