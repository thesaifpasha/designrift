import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules", ".next"],
    // Checking contrast for the whole color cube takes a while on a slow machine.
    testTimeout: 60_000,
  },
})
