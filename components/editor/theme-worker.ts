import { toCss, type ColorFormat } from "@/lib/engine/format"
import type { ThemeSpec } from "@/lib/engine/spec"
import { createTheme } from "@/lib/engine/theme"

import { describeTheme } from "./theme-facts"

export type ThemeJob =
  | { type: "facts"; spec: ThemeSpec }
  | { type: "css"; spec: ThemeSpec; format: ColorFormat }

/** Answers on the port that came with the job, so replies can't be mixed up. */
addEventListener("message", ({ data, ports }: MessageEvent<ThemeJob>) => {
  ports[0].postMessage(
    data.type === "facts"
      ? describeTheme(data.spec)
      : toCss(createTheme(data.spec), { format: data.format })
  )
})
