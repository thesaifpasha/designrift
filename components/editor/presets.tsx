"use client"

import { SearchIcon, XIcon } from "lucide-react"
import { memo, useDeferredValue, useMemo, useRef } from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ThemeMark } from "@/components/theme-mark"
import type { ThemeSpec } from "@/lib/engine/spec"
import { cn } from "@/lib/utils"
import { chosenFrame, pressable } from "@/lib/feel"

import { useEditor } from "./editor-provider"
import { isSame } from "./history"
import type { PresetCard } from "./types"
import { usePresetCards } from "./use-preset-cards"

export function PresetSearch({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const field = useRef<HTMLInputElement>(null)
  return (
    <div className="px-5 pt-5 pb-4">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          ref={field}
          type="search"
          aria-label="Search presets"
          placeholder="Try Stripe, bank or violet"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="[&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              aria-label="Clear search"
              onClick={() => {
                onChange("")
                field.current?.focus()
              }}
            >
              <XIcon />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </div>
  )
}

/** The library, narrowed to what matches every word of the search. */
export function PresetTiles({ search }: { search: string }) {
  const { spec, replace } = useEditor()
  const presets = usePresetCards()
  // Typing goes first; the list may follow a moment later.
  const settled = useDeferredValue(search.trim().toLowerCase())
  const found = useMemo(
    () => (Array.isArray(presets) ? findPresets(presets, settled) : []),
    [presets, settled]
  )

  return (
    <>
      <p role="status" className="text-sm text-muted-foreground">
        {!presets
          ? "Loading the presets."
          : presets === "failed"
            ? "The presets could not load. Check your connection and reload the page."
            : found.length === 0
              ? "No preset matches. Try a brand, an industry or a color."
              : settled && (
                  <span className="sr-only">{found.length} found</span>
                )}
      </p>
      <Tiles
        presets={found}
        current={found.find((preset) => isSame(preset.spec, spec))}
        onPick={replace}
      />
    </>
  )
}

/** Names that start with the search come first, then other names, then the rest. */
function findPresets(presets: PresetCard[], search: string): PresetCard[] {
  if (!search) return presets
  const words = search.split(/\s+/)
  const rank = (preset: PresetCard) => {
    const name = preset.name.toLowerCase()
    if (name.startsWith(search)) return 0
    return words.some((word) => name.includes(word)) ? 1 : 2
  }
  return presets
    .filter(({ keywords }) => words.every((word) => keywords.includes(word)))
    .sort((a, b) => rank(a) - rank(b))
}

/** Memoized: dragging a color would otherwise render all of them every frame. */
const Tiles = memo(function Tiles({
  presets,
  current,
  onPick,
}: {
  presets: PresetCard[]
  current?: PresetCard
  onPick: (spec: ThemeSpec) => void
}) {
  return (
    <ul className="-mx-1 grid grid-cols-2">
      {presets.map((preset) => (
        // Tiles out of sight cost nothing. The padding is room for the frame.
        <li
          key={preset.slug}
          className="p-1 [contain-intrinsic-size:auto_5.25rem] [content-visibility:auto]"
        >
          <PresetTile
            preset={preset}
            current={preset === current}
            onPick={onPick}
          />
        </li>
      ))}
    </ul>
  )
})

/** Memoized, so picking one only renders the two that change. */
const PresetTile = memo(function PresetTile({
  preset: { name, description, spec, sample },
  current,
  onPick,
}: {
  preset: PresetCard
  current: boolean
  onPick: (spec: ThemeSpec) => void
}) {
  // Tall things stop rounding at 1rem, here as in the theme itself.
  const radius = Math.min(spec.radius, 1)
  return (
    <button
      type="button"
      title={description}
      aria-pressed={current}
      data-checked={current ? "" : undefined}
      onClick={() => onPick(spec)}
      style={
        { ...sample, "--tile-radius": `${radius}rem` } as React.CSSProperties
      }
      className={cn(
        pressable,
        "group block w-full rounded-(--tile-radius) text-left text-xs font-medium text-(--sample-text) outline-none [--press:0.98] focus-visible:ring-3 focus-visible:ring-ring"
      )}
    >
      <span
        className={cn(
          chosenFrame,
          "block after:-inset-1 after:scale-96 after:rounded-[calc(var(--tile-radius)*1.2)]"
        )}
      >
        <span className="flex h-19 flex-col justify-between rounded-(--tile-radius) border border-(--sample-line) bg-(--sample-page) p-2.5 transition-[border-color] duration-150 group-hover:border-(--sample-text)">
          <span className="line-clamp-2">{name}</span>
          <ThemeMark
            colors={[
              "var(--sample-button)",
              "var(--sample-second)",
              "var(--sample-third)",
            ]}
            className="size-7 self-end"
          />
        </span>
      </span>
    </button>
  )
})
