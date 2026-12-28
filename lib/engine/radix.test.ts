import { describe, expect, it } from "vitest"

import { generateRadixScales, type Appearance } from "./radix"
import fixture from "./radix.fixture.json"

describe("generateRadixScales", () => {
  // The fixture is output from the unmodified generator on radix-ui.com.
  it.each(fixture)(
    "matches radix-ui.com for $input.accent on $input.background",
    ({ input, accent, gray }) => {
      const scales = generateRadixScales({
        ...input,
        appearance: input.appearance as Appearance,
      })
      expect(scales).toEqual({ accent, gray })
    }
  )
})
