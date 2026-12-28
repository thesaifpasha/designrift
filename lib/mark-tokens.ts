import type { ThemeSpec } from "./engine/spec"
import type { TokenName } from "./engine/tokens"

/** Which colors of a theme paint the logo, when the logo stands for that theme. */
export function markTokens({
  secondary,
}: ThemeSpec): [main: TokenName, second: TokenName, third: TokenName] {
  // Without a second color, highlight is just the main color again.
  return ["primary", secondary ? "highlight" : "chart-2", "chart-3"]
}
