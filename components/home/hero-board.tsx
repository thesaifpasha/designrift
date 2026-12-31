"use client"

import {
  Suspense,
  lazy,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { flushSync } from "react-dom"

import { CutHandle } from "@/components/cut-handle"
import { Glass } from "@/components/site/glass"
import { useMode, type Mode } from "@/lib/mode"
import { whenIdle } from "@/lib/when-idle"

import { CutSide, type Side } from "./cut-side"
import {
  SubjectSwitch,
  ViewSwitch,
  type Subject,
  type View,
} from "./hero-switches"

const loadGame = () => import("./hero-game")
const loadFilm = () => import("./hero-film")
const loadGraphics = () => import("./hero-graphics")
const loadShowcase = () => import("@/components/demos/showcase")
const HeroGame = lazy(loadGame)
const HeroFilm = lazy(loadFilm)
const HeroGraphics = lazy(loadGraphics)
type Showcase = Awaited<ReturnType<typeof loadShowcase>>["ShowcaseDemo"]

/** Where the cut stands when it is out of sight. Light lies left of it, dark right. */
const CUT = {
  light: "calc(100% + var(--lean) + var(--half-gap))",
  dark: "calc(0% - var(--lean) - var(--half-gap))",
}

/**
 * The board of the hero: films, games, graphics or an app, in light, dark, or both
 * at once. A slanted cut sweeps across to change the mode, and stops halfway to
 * compare.
 *
 * Games, films and graphics are alive on both sides, and follow the same clock. Only one
 * app is alive, so whatever a visitor changed on it survives. The other side of
 * the cut is a still picture of it, taken when the cut sets off.
 */
export function HeroBoard({
  start,
  end,
}: {
  /** Left and right of the buttons, where there is room. */
  start: React.ReactNode
  end: React.ReactNode
}) {
  const site = useMode()
  const [subject, setSubject] = useState<Subject>("video")
  const [choice, setChoice] = useState<{ view: View; mode: Mode; site: Mode }>()
  const [split, setSplit] = useState(50)
  /** While the cut is on screen, there are two sides, and they have to match. */
  const [cutting, setCutting] = useState(false)
  // Switching the whole site to another mode overrules what was chosen here.
  if (choice && choice.site !== site) {
    setChoice(undefined)
    setCutting(false)
  }
  const view = choice?.view ?? site

  const [controls, setControls] = useState<HTMLDivElement | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const picture = useRef<HTMLDivElement>(null)

  // The app loads with the first wish to see it, and stays from then on.
  const [Showcase, setShowcase] = useState<Showcase>()
  const away = subject !== "interface"
  useEffect(() => {
    if (away) return
    void loadShowcase().then(({ ShowcaseDemo }) =>
      setShowcase(() => ShowcaseDemo)
    )
  }, [away])
  useLayoutEffect(() => {
    if (!cutting || away || !Showcase) picture.current!.replaceChildren()
    else takePicture(board.current!, picture.current!)
  }, [cutting, away, Showcase])

  // Games and films start once the page is ready and somebody can see them.
  const [awake, setAwake] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return
        observer.disconnect()
        whenIdle(() => setAwake(true))
      },
      { rootMargin: "100px" }
    )
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])

  /** Once the cut has left the picture, one side is enough again. */
  const settle = () => {
    const sweeping = [...frame.current!.children].some((part) =>
      part
        .getAnimations()
        .some(
          (animation) =>
            animation instanceof CSSTransition &&
            animation.transitionProperty === "--cut"
        )
    )
    if (!sweeping) setCutting(false)
  }

  const show = (next: View) => {
    if (!site || next === view) return
    // What moves by itself stops first, so both sides show the same moment.
    flushSync(() => setCutting(true))
    // The other side has to be there before the cut leaves its old place.
    flushSync(() =>
      setChoice({
        view: next,
        mode: next === "compare" ? (choice?.mode ?? site) : next,
        site,
      })
    )
    // It may be there already, after a change of mind for example.
    if (next !== "compare") settle()
  }

  const turnTo = (next: Subject) => {
    setSubject(next)
    if (view !== "compare") setCutting(false)
  }

  const arrive = ({ propertyName }: React.TransitionEvent) => {
    if (propertyName === "--cut" && view !== "compare") settle()
  }

  const cut = view && (view === "compare" ? `${split}%` : CUT[view])
  const one: Side = {
    id: "chosen",
    mode: choice?.mode,
    place: choice?.mode,
    cut,
  }
  const opposite = choice?.mode === "light" ? "dark" : "light"
  const other: Side = {
    id: "other",
    mode: opposite,
    place: choice && opposite,
    cut,
  }
  const sides = cutting ? [one, other] : [one]

  return (
    <section
      aria-label="What a theme can color"
      className="relative grid min-h-80 min-w-0 [--dock:4.5rem] sm:[--dock:5rem] lg:[--dock:5.5rem]"
    >
      <div className="absolute inset-x-2 bottom-3 z-20 mx-auto max-w-[77.5rem] rounded-2xl p-1.5 text-popover-foreground sm:inset-x-5 sm:bottom-4 sm:p-2">
        <Glass className="-z-10" />
        <div ref={setControls} />
        <div className="grid grid-cols-[1fr_auto] items-center gap-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
          <div className="flex min-w-0 items-center gap-2.5 px-3 max-sm:hidden">
            {start}
          </div>
          <SubjectSwitch
            subject={subject}
            onChange={turnTo}
            onApproach={() => {
              void loadGame()
              void loadGraphics()
              void loadShowcase()
            }}
          />
          <div className="flex items-center justify-end gap-1 sm:px-1">
            <ViewSwitch view={view} onChange={show} />
            <div className="max-xl:hidden">{end}</div>
          </div>
        </div>
      </div>
      <div
        ref={frame}
        onTransitionEnd={arrive}
        onTransitionCancel={arrive}
        className="cut-frame bg-muted"
      >
        {/* Not in an Activity of its own: React would have to wake all of it
              in one go as soon as the mode is known. */}
        <CutSide side={one} ref={board} hidden={away}>
          {Showcase && <Showcase still={cutting || away} />}
        </CutSide>
        <CutSide side={other} ref={picture} hidden={away} />
        <Suspense>
          {subject === "video" && awake && controls && (
            <HeroFilm sides={sides} controls={controls} />
          )}
          {subject === "game" && awake && controls && (
            <HeroGame sides={sides} controls={controls} />
          )}
          {subject === "graphics" && <HeroGraphics sides={sides} />}
        </Suspense>
        <div
          style={{ "--cut": cut } as React.CSSProperties}
          className="cut-track pointer-events-none absolute inset-0 z-10"
        >
          <CutHandle
            shown={view === "compare"}
            split={split}
            onMove={(percent) => {
              // Follows the pointer without waiting for React.
              const at = Math.min(97, Math.max(3, percent))
              for (const part of frame.current!
                .children as Iterable<HTMLElement>) {
                part.style.setProperty("--cut", `${at}%`)
              }
              return at
            }}
            onSettle={setSplit}
          />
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
