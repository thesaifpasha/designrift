"use client"

import { useEffect, useRef, useState } from "react"

import type { ColorFormat } from "@/lib/engine/format"
import type { ThemeSpec } from "@/lib/engine/spec"

import { isSame } from "./history"
import type { ThemeFacts } from "./theme-facts"
import type { ThemeJob } from "./theme-worker"

let worker: Worker | undefined

/**
 * The facts of the theme being edited. They take several engine runs, so a
 * worker does them and dragging a color only costs the page a repaint. While
 * the worker is busy, only the newest theme waits; the ones between are skipped.
 * The setter is for facts that somebody else has already found.
 */
export function useThemeFacts(spec: ThemeSpec, initial: ThemeFacts) {
  const [facts, setFacts] = useState(initial)
  const queue = useRef<{ busy: boolean; next?: ThemeSpec }>({ busy: false })

  useEffect(() => {
    const line = queue.current
    line.next = spec
    if (line.busy) return
    line.busy = true
    void (async () => {
      while (line.next) {
        const next = line.next
        line.next = undefined
        const latest = await run<ThemeFacts>({ type: "facts", spec: next })
        // Often it only confirms what the server sent, and nothing renders.
        setFacts((now) => (isSame(now.spec, latest.spec) ? now : latest))
      }
      line.busy = false
    })()
  }, [spec])

  return [facts, setFacts] as const
}

/** The stylesheet for a theme, or undefined until it has been written once. */
export function useThemeCss(spec: ThemeSpec, format: ColorFormat) {
  const [css, setCss] = useState<string>()

  useEffect(() => {
    let stale = false
    void run<string>({ type: "css", spec, format }).then((result) => {
      if (!stale) setCss(result)
    })
    return () => {
      stale = true
    }
  }, [spec, format])

  return css
}

/** A palette for drawing programs, or a LUT for video editors. */
export const makeFile = (spec: ThemeSpec, type: "palette" | "lut") =>
  run<string>({ type, spec })

function run<Result>(job: ThemeJob): Promise<Result> {
  worker ??= new Worker(new URL("./theme-worker.ts", import.meta.url), {
    type: "module",
  })
  const { port1, port2 } = new MessageChannel()
  worker.postMessage(job, [port2])
  return new Promise((resolve) => {
    port1.onmessage = ({ data }: MessageEvent<Result>) => {
      port1.close()
      resolve(data)
    }
  })
}
