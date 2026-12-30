import { toCss, type ColorFormat } from "@/lib/engine/format"
import type { ThemeSpec } from "@/lib/engine/spec"
import { toCube, toGpl } from "@/lib/engine/palette"
import { createTheme } from "@/lib/engine/theme"

import { describeTheme } from "./theme-facts"

export type ThemeJob =
  | { type: "facts"; spec: ThemeSpec }
  | { type: "css"; spec: ThemeSpec; format: ColorFormat }
  | { type: "palette" | "lut"; spec: ThemeSpec }

function answer(job: ThemeJob) {
  switch (job.type) {
    case "facts":
      return describeTheme(job.spec)
    case "css":
      return toCss(createTheme(job.spec), { format: job.format })
    case "palette":
      return toGpl(createTheme(job.spec))
    case "lut":
      return toCube(createTheme(job.spec))
  }
}

/** Answers on the port that came with the job, so replies can't be mixed up. */
addEventListener("message", ({ data, ports }: MessageEvent<ThemeJob>) => {
  ports[0].postMessage(answer(data))
})
