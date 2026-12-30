import type { Stage } from "./stage"

/** A film in one technique, ready to be drawn. */
export interface Reel {
  /** What comes after what, in seconds. */
  scenes: { name: string; length: number }[]
  /** The best single picture, for everybody who prefers no motion. */
  still: number
  /** Same time, same theme, same picture. The end leads back to the start. */
  draw: (stage: Stage, time: number) => void
  /**
   * Resolves once the picture that was asked for last has arrived, and gives nothing
   * if it is there already. Only real footage needs it.
   */
  settle?: () => Promise<void> | undefined
}

export const lengthOf = ({ scenes }: Reel) =>
  scenes.reduce((sum, { length }) => sum + length, 0)
