/** Undo and redo for one flat value, where a whole drag counts as one step. */
export interface History<T extends object> {
  past: T[]
  present: T
  future: T[]
  /** What the value was when the running drag started. */
  settled?: T
}

const MAX_STEPS = 100

export function startHistory<T extends object>(present: T): History<T> {
  return { past: [], present, future: [] }
}

/** Shows a value without recording it, for every move of a drag. */
export function preview<T extends object>(
  history: History<T>,
  value: T
): History<T> {
  return {
    ...history,
    present: value,
    settled: history.settled ?? history.present,
  }
}

/** Records a value as one step from wherever the drag, if any, started. */
export function commit<T extends object>(
  history: History<T>,
  value: T
): History<T> {
  const from = history.settled ?? history.present
  if (isSame(from, value)) {
    return { past: history.past, present: from, future: history.future }
  }
  return {
    past: [...history.past, from].slice(-MAX_STEPS),
    present: value,
    future: [],
  }
}

export function undo<T extends object>(history: History<T>): History<T> {
  const { past, present, future } = commit(history, history.present)
  const previous = past.at(-1)
  return previous
    ? {
        past: past.slice(0, -1),
        present: previous,
        future: [present, ...future],
      }
    : { past, present, future }
}

export function redo<T extends object>(history: History<T>): History<T> {
  const { past, present, future } = commit(history, history.present)
  const [next, ...rest] = future
  return next
    ? { past: [...past, present], present: next, future: rest }
    : { past, present, future }
}

/** A missing property and one set to undefined mean the same thing. */
export function isSame<T extends object>(a: T, b: T): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof T>
  return [...keys].every((key) => a[key] === b[key])
}
