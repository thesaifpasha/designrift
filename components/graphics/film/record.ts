import type { Projector, Screen } from "./projector"

const TYPES = [
  "video/mp4;codecs=avc1.640028",
  "video/mp4",
  "video/webm;codecs=vp9",
  "video/webm",
]

/**
 * Records one round of the film, in real time and with no server involved. The
 * theme may change on the way, and the video shows it.
 */
export async function recordFilm(
  projector: Projector,
  palette: Screen["palette"],
  [width, height]: [number, number],
  signal: AbortSignal
): Promise<Blob | undefined> {
  const canvas = Object.assign(document.createElement("canvas"), {
    width,
    height,
  })
  const type = TYPES.find((entry) => MediaRecorder.isTypeSupported(entry))
  const recorder = new MediaRecorder(canvas.captureStream(60), {
    mimeType: type,
    // Flat colors need little, and it stays small enough to send around.
    videoBitsPerSecond: 3_000_000,
  })
  const chunks: Blob[] = []
  recorder.ondataavailable = ({ data }) => chunks.push(data)

  const remove = projector.add({
    canvas,
    size: [width, height],
    palette,
    visible: true,
  })
  projector.seek(0)
  projector.play()
  recorder.start()

  // Nothing is drawn while the page is out of sight, so the tape stops too.
  const follow = () => (document.hidden ? recorder.pause() : recorder.resume())
  document.addEventListener("visibilitychange", follow)

  await new Promise<void>((done) => {
    let last = 0
    const stopListening = projector.listen(() => {
      if (projector.time < last) finish()
      last = projector.time
    })
    const finish = () => {
      stopListening()
      signal.removeEventListener("abort", finish)
      document.removeEventListener("visibilitychange", follow)
      remove()
      recorder.onstop = () => done()
      recorder.stop()
    }
    signal.addEventListener("abort", finish)
  })
  if (signal.aborted) return
  const kind = recorder.mimeType.includes("mp4") ? "mp4" : "webm"
  return new Blob(chunks, { type: `video/${kind}` })
}
