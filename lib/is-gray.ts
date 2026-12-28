/** Black, white and everything between them, from a hex color. */
export function isGray(hex: string): boolean {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return Math.max(...channels) - Math.min(...channels) < 40
}
