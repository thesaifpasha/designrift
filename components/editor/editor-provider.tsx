"use client"

import { useShortcut } from "@ui-sdk/react/shortcuts"
import { useSearchParams } from "next/navigation"
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"

import type { ThemeSpec } from "@/lib/engine/spec"
import type { Suggestion } from "@/lib/engine/suggestions"
import {
  applyTheme,
  useSiteTheme,
  warmUp,
  type Origin,
} from "@/lib/theme-store"

import {
  commit,
  preview,
  redo,
  startHistory,
  undo,
  type History,
} from "./history"
import { shuffle } from "./shuffle"
import type { ThemeFacts } from "./theme-facts"
import type { Lockable, PresetCard } from "./types"
import { useThemeFacts } from "./use-theme-facts"

const URL_DELAY_MS = 250

/** Everything where Space already means something. */
const USES_SPACE =
  'a, button, select, textarea, summary, input:not([type="range"]), [contenteditable], [role="button"], [role="menu"], [role="listbox"], [role="dialog"]'

interface Editor {
  spec: ThemeSpec
  /** May trail a step behind `spec` while a color is being dragged. */
  facts: ThemeFacts
  presets: PresetCard[]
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
  shared,
  query,
  initialFacts,
  presets,
  primaries,
  children,
}: {
  /** The theme in the URL, if it had one. */
  shared?: ThemeSpec
  /** The query `shared` was read from. */
  query: string
  initialFacts: ThemeFacts
  presets: PresetCard[]
  primaries: Suggestion[]
  children: React.ReactNode
}) {
  const site = useSiteTheme()
  const address = useSearchParams().toString()
  // Coming back to a page whose address was rewritten while editing, the
  // server's answer is outdated and the site still wears the newer theme.
  const [linked] = useState(address === query ? shared : undefined)
  const [state, setState] = useState<{
    history: History<ThemeSpec>
    untouched: boolean
  }>({ history: startHistory(linked ?? site), untouched: !linked })
  const [locks, setLocks] = useState({
    color: false,
    tint: false,
    radius: false,
  })

  // The visitor's own theme is only known once the page is interactive.
  if (state.untouched && state.history.present !== site) {
    setState({ history: startHistory(site), untouched: true })
  }

  const { history } = state
  const spec = history.present
  const facts = useThemeFacts(spec, initialFacts)
  const frame = useRef(0)

  useEffect(() => {
    if (linked) void applyTheme(linked)
    else warmUp()
  }, [linked])

  useEffect(() => {
    if (window.location.search.slice(1) === facts.query) return
    const timer = setTimeout(() => {
      window.history.replaceState(null, "", `?${facts.query}`)
    }, URL_DELAY_MS)
    return () => clearTimeout(timer)
  }, [facts.query])

  // Stable, so the preset tiles can sit out every other change.
  const replace = useCallback((next: ThemeSpec, origin?: Origin) => {
    cancelAnimationFrame(frame.current)
    setState((now) => ({
      history: commit(now.history, next),
      untouched: false,
    }))
    void applyTheme(next, origin)
  }, [])
  const show = (next: History<ThemeSpec>) => {
    cancelAnimationFrame(frame.current)
    setState({ history: next, untouched: false })
    void applyTheme(next.present)
  }
  const shuffleTheme = (origin?: Origin) =>
    replace(shuffle(spec, presets, locks), origin)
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
        presets,
        primaries,
        drag: (change) => {
          const next = { ...spec, ...change }
          setState({ history: preview(history, next), untouched: false })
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
      {children}
    </EditorContext>
  )
}
