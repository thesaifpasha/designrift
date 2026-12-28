"use client"

import { PauseIcon, PlayIcon } from "lucide-react"
import { useEffect, useEffectEvent, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import type { ThemeSpec } from "@/lib/engine/spec"

import { STEP, StageChat, StageStatus } from "./agent-stage-chat"
import { StagePicker } from "./agent-stage-picker"
import { sweepAway } from "./agent-stage-sweep"
import { MusicPlayer } from "./music-player"

/** What the app wears: every token for both modes, and the mode it shows. */
export interface Look {
  style: Record<string, string>
  mode: "light" | "dark"
  /** Its main colors, for the logo mark and the edge it arrives behind. */
  stripes: [main: string, second: string, third: string]
}

/** One request and everything the agent answered. */
export interface Scene {
  sentence: string
  wish: string
  reply: string
  /** The parameters exactly as the agent wrote them. */
  query: string
  spec: ThemeSpec
  /** The same theme the way this site spells it, to recognize it when worn. */
  siteQuery: string
  look: Look
  /** The colors the agent decided on, by what they are for. */
  colors: Record<string, string>
  /** The lowest text contrast in either mode. */
  contrast: number
}

interface Run {
  scene: number
  step: number
  /** Tells two runs of the same sentence apart. */
  id: number
}

/** Milliseconds from each step to the next. The theme lands after 1.7 seconds. */
const PAUSES = [250, 400, 500, 550, 700]

/** How long a finished theme stays before the next sentence starts by itself. */
const REST = 5600

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches

export function Stage({ before, scenes }: { before: Look; scenes: Scene[] }) {
  const [look, setLook] = useState(before)
  const [run, setRun] = useState<Run>()
  const [touring, setTouring] = useState(true)
  const [awake, setAwake] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const app = useRef<HTMLDivElement>(null)
  const layers = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!stage.current) return
    const observer = new IntersectionObserver(
      ([entry]) => setAwake(entry.isIntersecting),
      // Counts as seen once it reaches the middle of the screen, however tall.
      { rootMargin: "-45% 0px" }
    )
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [])

  const dress = (next: Look) => {
    if (app.current && layers.current)
      sweepAway(app.current, layers.current, next.stripes)
    setLook(next)
  }

  const play = (scene: number) =>
    setRun({ scene, step: STEP.asked, id: (run?.id ?? 0) + 1 })

  const playNext = () => play(run ? (run.scene + 1) % scenes.length : 0)

  const advance = useEffectEvent(() => {
    if (!run || run.step === STEP.done) return playNext()
    if (run.step === STEP.installs) {
      dress(scenes[run.scene].look)
    }
    setRun({ ...run, step: run.step + 1 })
  })

  const working = run !== undefined && run.step < STEP.done
  useEffect(() => {
    // A started run always finishes. Only the tour waits for an audience.
    if (!working && (!awake || !touring || calm())) return
    const pause = working ? PAUSES[run.step] : run ? REST : 300
    const timer = setTimeout(advance, pause)
    return () => clearTimeout(timer)
  }, [awake, working, touring, run])

  const scene = run && scenes[run.scene]
  const stopTour = () => setTouring(false)

  return (
    <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
      <div
        ref={stage}
        onPointerDownCapture={stopTour}
        onKeyDownCapture={stopTour}
        className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl border bg-card text-card-foreground lg:h-[50rem] lg:grid-cols-[21.5rem_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)]"
      >
        <div className="grid gap-2.5 p-4 pb-3 lg:border-r lg:p-5 lg:pb-4">
          <StagePicker
            scenes={scenes}
            active={run?.scene}
            rest={
              touring && awake && run?.step === STEP.done ? REST : undefined
            }
            onPick={play}
          />
          <div className="lg:hidden">
            <StageStatus step={run?.step} />
          </div>
        </div>

        {/* Below the app on small screens, so a press shows its effect at once. */}
        <div className="p-4 max-lg:order-last lg:border-r lg:px-5 lg:pt-0 lg:pb-5">
          <div className="min-h-[27.25rem] max-w-xl lg:border-t lg:pt-4">
            {run && scene ? (
              <StageChat key={run.id} scene={scene} step={run.step} />
            ) : (
              <p className="text-sm text-muted-foreground">
                The steps and the answer show up here.
              </p>
            )}
          </div>
        </div>

        <div
          className="@container relative isolate min-h-0 overflow-hidden max-lg:border-y lg:col-start-2 lg:row-span-2 lg:row-start-1"
          // Someone wants to use the app, so get the old look out of the way.
          onPointerDown={() =>
            layers.current
              ?.getAnimations({ subtree: true })
              .forEach((animation) => animation.updatePlaybackRate(3))
          }
        >
          <div
            ref={app}
            role="group"
            aria-label="Overtone, a music app"
            data-mode={look.mode}
            style={look.style}
            className="h-full"
          >
            <MusicPlayer
              awake={awake}
              mode={look.mode}
              onMode={() =>
                dress({
                  ...look,
                  mode: look.mode === "dark" ? "light" : "dark",
                })
              }
            />
          </div>
          <div
            ref={layers}
            inert
            aria-hidden
            className="pointer-events-none absolute inset-0"
          />
        </div>
      </div>

      <div className="mt-3 flex min-h-9 items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>Real answers from an agent that had only our guide.</p>
        <Button
          variant="ghost"
          className="motion-reduce:hidden"
          onClick={() => {
            setTouring(!touring)
            if (!touring && !working) playNext()
          }}
        >
          {touring ? (
            <PauseIcon data-icon="inline-start" />
          ) : (
            <PlayIcon data-icon="inline-start" />
          )}
          {touring ? "Stop the tour" : "Play them all"}
        </Button>
      </div>
      {/* Only answers someone asked for are read out, not the tour. */}
      <p role="status" className="sr-only">
        {!touring && run?.step === STEP.done && scene?.reply}
      </p>
    </div>
  )
}
