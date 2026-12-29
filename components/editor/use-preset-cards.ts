import { useEffect, useState } from "react"

import type { PresetCard } from "./types"

let cards: PresetCard[] | undefined
let request: Promise<PresetCard[]> | undefined

/** Fetches the library once. It is large, so the page doesn't bring it along. */
export function loadPresetCards(): Promise<PresetCard[]> {
  request ??= download().catch((error) => {
    // The next one to ask tries again.
    request = undefined
    throw error
  })
  return request
}

/** What is there of it by now, for those who can't wait. */
export function presetCardsSoFar(): PresetCard[] {
  return cards ?? []
}

/** The library, undefined while it loads, or "failed" without a connection. */
export function usePresetCards(): PresetCard[] | "failed" | undefined {
  const [shown, setShown] = useState<PresetCard[] | "failed" | undefined>(cards)
  useEffect(() => {
    let gone = false
    const show = (result: PresetCard[] | "failed") => {
      if (!gone) setShown(result)
    }
    loadPresetCards().then(show, () => show("failed"))
    return () => {
      gone = true
    }
  }, [])
  return shown
}

async function download() {
  const response = await fetch("/editor/presets", { priority: "low" })
  if (!response.ok) throw new Error(`No presets: ${response.status}`)
  cards = (await response.json()) as PresetCard[]
  return cards
}
