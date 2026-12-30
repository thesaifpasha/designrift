"use client"

import { useShortcut } from "@ui-sdk/react/shortcuts"
import {
  createContext,
  use,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react"

import type { ThemeSpec } from "@/lib/engine/spec"
import type { Suggestion } from "@/lib/engine/suggestions"
import {
  applyTheme,
  useSiteTheme,
  warmUp,
  wornTheme,
  type Origin,
} from "@/lib/theme-store"

import { Address } from "./address"
import {
  commit,
  isSame,
  preview,
  redo,
  startHistory,
  undo,
  type History,
} from "./history"
import { shuffle } from "./shuffle"
import type { ThemeFacts } from "./theme-facts"
import type { Lockable } from "./types"
import { loadPresetCards, presetCardsSoFar } from "./use-preset-cards"
import { useThemeFacts } from "./use-theme-facts"

/** Everything where Space already means something. */
const USES_SPACE =
  '[data-uses-space], a, button, select, textarea, summary, input:not([type="range"]), [contenteditable], [role="button"], [role="menu"], [role="listbox"], [role="dialog"]'

interface Editor {
  spec: ThemeSpec
  /** May trail a step behind `spec` while a color is being dragged. */
  facts: ThemeFacts
  /** Named colors to start from. */
  primaries: Suggestion[]
  /** Shows a change while it is still being dragged. */
  drag: (change: Partial<ThemeSpec>) => void
  /** Makes a change that undo can take back. */
  change: (change: Partial<ThemeSpec>) => void
  /** Swaps the whole theme. */
  replace: (spec: ThemeSpec) => void
  /** With an origin, a ripple runs out from there. */
  shuffle: (origin?: Origin) => void
  locks: Record<Lockable, boolean>
  toggleLock: (name: Lockable) => void
  undo?: () => void
  redo?: () => void
}

const EditorContext = createContext<Editor | null>(null)

export function useEditor(): Editor {
  const editor = use(EditorContext)
  if (!editor) throw new Error("useEditor needs an EditorProvider")
  return editor
}

/**
 * Holds the theme being edited. Only what calls useEditor() renders when it
 * changes. The demos don't: they get new colors from the page's stylesheet.
 */
export function EditorProvider({
  initialFacts,
  primaries,
  children,
}: {
  /** About the start theme. */
  initialFacts: ThemeFacts
  primaries: Suggestion[]
  children: React.ReactNode
}) {
  const site = useSiteTheme()
  const [state, setState] = useState<{
    history: History<ThemeSpec>
    /** Nobody has changed the theme on this visit, so it is the site's. */
    following: boolean
  }>({ history: startHistory(site), following: true })
  const [locks, setLocks] = useState({
    color: false,
    tint: false,
    radius: false,
  })

  // A saved theme is only known once the page is interactive. And while Next.js
  // hides the editor, another one can be picked on the homepage.
  if (state.following && !isSame(state.history.present, site)) {
    setState({ history: adopt(state.history, site), following: true })
  }
  useLayoutEffect(
    () => () => setState((now) => ({ ...now, following: true })),
    []
  )

  const { history } = state
  const spec = history.present
  const [facts, setFacts] = useThemeFacts(spec, initialFacts)
  const frame = useRef(0)

  const arrive = (linked?: ThemeSpec, linkedFacts?: ThemeFacts) => {
    // Shuffling and the Presets tab are quicker with these at hand.
    loadPresetCards().catch(() => {})
    // Whoever was faster than the address keeps what they chose.
    if (!state.following) return
    if (linkedFacts) setFacts(linkedFacts)
    if (!linked || isSame(linked, wornTheme())) return warmUp()
    setState({ history: adopt(history, linked), following: false })
    void applyTheme(linked)
  }

  // Stable, so the preset tiles can sit out every other change.
  const replace = useCallback((next: ThemeSpec, origin?: Origin) => {
    cancelAnimationFrame(frame.current)
    setState((now) => ({
      history: commit(now.history, next),
      following: false,
    }))
    void applyTheme(next, origin)
  }, [])
  const show = (next: History<ThemeSpec>) => {
    cancelAnimationFrame(frame.current)
    setState({ history: next, following: false })
    void applyTheme(next.present)
  }
  const shuffleTheme = (origin?: Origin) =>
    replace(shuffle(spec, presetCardsSoFar(), locks), origin)
  const goBack = () => show(undo(history))
  const goForward = () => show(redo(history))
  const canUndo = history.past.length > 0
  const canRedo = history.future.length > 0

  useShortcut("mod+z", goBack, {
    allowInInput: false,
    description: "Undo",
    when: () => canUndo,
  })
  useShortcut("mod+shift+z mod+y", goForward, {
    allowInInput: false,
    description: "Redo",
    when: () => canRedo,
  })
  useShortcut("space", () => shuffleTheme(), {
    description: "Shuffle",
    when: () => !document.activeElement?.closest(USES_SPACE),
  })

  return (
    <EditorContext
      value={{
        spec,
        facts,
        primaries,
        drag: (change) => {
          const next = { ...spec, ...change }
          setState({ history: preview(history, next), following: false })
          // Pointers can report faster than the screen repaints.
          cancelAnimationFrame(frame.current)
          frame.current = requestAnimationFrame(() => void applyTheme(next))
        },
        change: (change) => replace({ ...spec, ...change }),
        replace,
        shuffle: shuffleTheme,
        locks,
        toggleLock: (name) =>
          setLocks((now) => ({ ...now, [name]: !now[name] })),
        undo: canUndo ? goBack : undefined,
        redo: canRedo ? goForward : undefined,
      }}
    >
      <Address spec={spec} facts={facts} onRead={arrive} />
      {children}
    </EditorContext>
  )
}

/** Takes over a theme that was chosen elsewhere. Undo leads back, if there is a way back. */
function adopt(
  history: History<ThemeSpec>,
  theme: ThemeSpec
): History<ThemeSpec> {
  const unused = history.past.length + history.future.length === 0
  return unused ? startHistory(theme) : commit(history, theme)
}
