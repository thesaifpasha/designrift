export const TINTS = ["none", "soft", "rich", "full"] as const

/** How much of the canvas color backgrounds, cards and borders carry. */
export type Tint = (typeof TINTS)[number]
