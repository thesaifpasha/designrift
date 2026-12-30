/** Waits for a moment in which the page has nothing else to do. Safari can't tell. */
export function whenIdle(run: () => void) {
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(run, { timeout: 500 })
  } else setTimeout(run, 60)
}
