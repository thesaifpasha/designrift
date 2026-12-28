import { expect, it } from "vitest"

import { specToParams } from "./engine/spec"
import { DEFAULT_QUERY, DEFAULT_THEME } from "./site-theme"

it("offers first-time visitors a command for the theme they see", () => {
  expect(specToParams(DEFAULT_THEME).toString()).toBe(DEFAULT_QUERY)
})
