"use client"

import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { useRef, useState } from "react"
import { flushSync } from "react-dom"

import { CutHandle } from "@/components/cut-handle"
import { ShowcaseDemo } from "@/components/demos/showcase"
import { useHydrated } from "@/lib/use-hydrated"
import { cn } from "@/lib/utils"

type Mode = "light" | "dark"
type View = Mode | "compare"

/** Where the cut stands when it is out of sight. Light lies left of it, dark right. */
const CUT = {
  light: "calc(100% + var(--lean) + var(--half-gap))",
  dark: "calc(0% - var(--lean) - var(--half-gap))",
}

const SIDE = { light: "cut-left", dark: "cut-right" }

/**
 * The board of the hero, in light, dark, or both at once. A slanted cut sweeps
 * across to change it, and stops halfway to compare.
 *
 * Only one board is alive, so whatever a visitor changed on it survives. The
 * other side of the cut is a still picture of it, taken when the cut sets off.
 */
export function HeroBoard({
  start,
  end,
}: {
  /** Left and right of the buttons, where there is room. */
  start: React.ReactNode
  end: React.ReactNode
}) {
  const { resolvedTheme } = useTheme()
  const hydrated = useHydrated()
  const site = hydrated ? (resolvedTheme as Mode) : undefined
  // Switching the whole site to another mode overrules what was chosen here.
  const [chosen, setChosen] = useState<{ view: View; mode: Mode; site: Mode }>()
  const choice = chosen?.site === site ? chosen : undefined
  const view = choice?.view ?? site
  const [split, setSplit] = useState(50)
  const [still, setStill] = useState(false)

  const live = useRef<HTMLDivElement>(null)
  const picture = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)

  const show = (next: View) => {
    if (!site || next === view) return
    // What moves by itself stops first, so both sides show the same moment.
    flushSync(() => setStill(true))
    takePicture(live.current!, picture.current!)
    // The picture has to be on screen before the cut leaves its old place.
    flushSync(() =>
      setChosen({
        view: next,
        mode: next === "compare" ? (choice?.mode ?? site) : next,
        site,
      })
    )
  }

  /** Follows the pointer without waiting for React. */
  const moveTo = (percent: number) => {
    const at = Math.min(97, Math.max(3, percent))
    for (const { current } of [live, picture, track]) {
      current!.style.setProperty("--cut", `${at}%`)
    }
    return at
  }

  const cut = view && {
    "--cut": view === "compare" ? `${split}%` : CUT[view],
  }

  return (
    <section
      aria-label="Parts of an app in the current theme"
      className="mx-auto max-w-[104rem] sm:px-5"
    >
      <div className="overflow-hidden border-y bg-card text-card-foreground sm:rounded-2xl sm:border">
        <div className="grid items-center gap-4 border-b p-2 sm:grid-cols-[1fr_auto_1fr]">
          <div className="flex min-w-0 items-center gap-2.5 px-3 max-sm:hidden">
            {start}
          </div>
          <ViewButtons view={view} onChange={show} />
          <div className="flex justify-end px-1 max-sm:hidden">{end}</div>
        </div>
        <div className="cut-frame h-[40rem] lg:h-[54rem]">
          <div
            ref={live}
            data-mode={choice?.mode}
            style={cut as React.CSSProperties}
            onTransitionEnd={({ target, propertyName }) => {
              if (target !== live.current || propertyName !== "--cut") return
              if (view === "compare") return
              picture.current!.replaceChildren()
              setStill(false)
            }}
            className={cn("cut-side", choice && SIDE[choice.mode])}
          >
            <ShowcaseDemo still={still} />
          </div>
          <div
            ref={picture}
            inert
            data-mode={choice?.mode === "light" ? "dark" : "light"}
            style={cut as React.CSSProperties}
            // Not display: none, which would make it skip its first sweep.
            className={cn(
              "cut-side",
              choice?.mode === "light" ? SIDE.dark : SIDE.light,
              !choice && "invisible"
            )}
          />
          <div
            ref={track}
            style={cut as React.CSSProperties}
            className="cut-track pointer-events-none absolute inset-0 z-10"
          >
            <CutHandle
              shown={view === "compare"}
              split={split}
              onMove={moveTo}
              onSettle={setSplit}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

/** Fills the frame with a copy of the board, at the same moment of every animation. */
function takePicture(board: HTMLElement, frame: HTMLElement) {
  const copies = [...board.childNodes].map((node) => node.cloneNode(true))
  frame.replaceChildren()
  for (const copy of copies as HTMLElement[]) {
    // Two radio buttons with one name would switch each other off.
    copy.querySelectorAll("[name]").forEach((e) => e.removeAttribute("name"))
  }
  frame.append(...copies)
  for (const [i, child] of [...board.children].entries()) {
    frame.children[i].scrollTop = child.scrollTop
  }
  const running = animationsIn(board)
  for (const [place, animation] of animationsIn(frame)) {
    const original = running.get(place)
    if (original) animation.currentTime = original.currentTime
    // Already over on the board, so the copy must not play it again.
    else animation.cancel()
  }
}

/** The CSS animations below an element, by where they run and what they are called. */
function animationsIn(root: HTMLElement): Map<string, CSSAnimation> {
  const elements = [...root.querySelectorAll("*")]
  const found = new Map<string, CSSAnimation>()
  for (const animation of root.getAnimations({ subtree: true })) {
    if (!(animation instanceof CSSAnimation)) continue
    const { target, pseudoElement } = animation.effect as KeyframeEffect
    const place = [
      elements.indexOf(target!),
      pseudoElement,
      animation.animationName,
    ]
    found.set(place.join(" "), animation)
  }
  return found
}

const VIEWS = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "compare", label: "Compare", Icon: CompareIcon },
] as const

/** Three big buttons. The selected look is one painted copy, shown through a window that slides. */
function ViewButtons({
  view,
  onChange,
}: {
  view: View | undefined
  onChange: (view: View) => void
}) {
  const index = VIEWS.findIndex(({ value }) => value === view)

  return (
    <fieldset className="relative grid w-full grid-cols-3 rounded-[calc(var(--radius)*0.8+0.25rem)] bg-muted p-1 sm:w-[27rem]">
      <legend className="sr-only">How to show the board</legend>
      {VIEWS.map(({ value, label, Icon }) => (
        <label
          key={value}
          className="group/view flex h-12 press cursor-pointer items-center justify-center gap-2 rounded-md text-base font-medium text-muted-foreground select-none hover:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring"
        >
          <input
            type="radio"
            name="board-view"
            value={value}
            checked={value === view}
            onChange={() => onChange(value)}
            className="sr-only"
          />
          <Icon className="size-5" />
          {label}
        </label>
      ))}
      <div
        aria-hidden
        style={{
          clipPath: `inset(0 ${(200 - index * 100) / 3}% 0 ${(index * 100) / 3}% round calc(var(--radius) * 0.8))`,
        }}
        className={cn(
          "pointer-events-none absolute inset-1 grid grid-cols-3 bg-primary text-primary-foreground transition-[clip-path,opacity] duration-300 ease-in-out motion-reduce:transition-none",
          index < 0 && "opacity-0"
        )}
      >
        {VIEWS.map(({ value, label, Icon }) => (
          <span
            key={value}
            className="flex items-center justify-center gap-2 text-base font-medium"
          >
            <Icon className="size-5" />
            {label}
          </span>
        ))}
      </div>
    </fieldset>
  )
}

function CompareIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H6l12 16H5.5A2.5 2.5 0 0 1 3 17.5Z" />
      <path
        d="M10 4h8.5A2.5 2.5 0 0 1 21 6.5v11q0 .8-.4 1.2Z"
        fill="currentColor"
      />
    </svg>
  )
}
