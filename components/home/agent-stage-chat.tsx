"use client"

import { ArrowRightIcon, CheckIcon } from "lucide-react"
import { useTheme } from "next-themes"
import Link from "next/link"
import { flushSync } from "react-dom"

import { CopyButton } from "@/components/copy-button"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { installCommand } from "@/lib/commands"
import { applyTheme, originOf, useSiteQuery } from "@/lib/theme-store"
import { cn } from "@/lib/utils"

import type { Scene } from "./agent-stage-live"

/** How far the agent has come. Each step stays on screen once it is reached. */
export const STEP = {
  asked: 0,
  reads: 1,
  picks: 2,
  installs: 3,
  checks: 4,
  done: 5,
}

const DOING = {
  [STEP.reads]: "Reading the guide",
  [STEP.picks]: "Choosing colors and corners",
  [STEP.installs]: "Installing the theme",
  [STEP.checks]: "Checking contrast",
}

/** The current step in one line, for screens where the conversation is below the app. */
export function StageStatus({ step }: { step?: number }) {
  const busy = step !== undefined && step < STEP.done
  return (
    <p
      aria-hidden
      className="flex h-5 items-center gap-2 text-sm text-muted-foreground"
    >
      {busy && <Spinner className="size-3.5 [animation-duration:600ms]" />}
      {step === STEP.done && <CheckIcon className="size-4 text-success" />}
      {step === undefined
        ? "Pick one and watch an agent do it."
        : busy
          ? DOING[Math.max(step, STEP.reads)]
          : "Theme installed, all text passes contrast"}
    </p>
  )
}

/**
 * One exchange. Everything is laid out from the start and only shows up later,
 * so nothing on the page moves while the agent works.
 */
export function StageChat({ scene, step }: { scene: Scene; step: number }) {
  const { sentence, query, reply, colors, spec, contrast } = scene
  const command = installCommand(query)
  return (
    <div className="flex flex-col gap-2.5 text-sm">
      <Bubble
        align="end"
        className="origin-bottom-right transition-[opacity,scale,translate] duration-250 ease-out starting:opacity-0 motion-safe:starting:translate-y-2 motion-safe:starting:scale-95"
      >
        <BubbleContent>{sentence}</BubbleContent>
      </Bubble>

      <Step
        at={STEP.reads}
        step={step}
        did={
          <>
            Read the guide at{" "}
            <a
              href="/llms.txt"
              className="rounded-sm text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              /llms.txt
            </a>
          </>
        }
      />

      <Step at={STEP.picks} step={step} did="Chose colors and corners">
        <dl className="mt-2 flex gap-1.5 text-xs text-muted-foreground">
          {Object.entries(colors).map(([name, color]) => (
            <div key={name} className="flex-1">
              <dt className="sr-only">{name}</dt>
              <dd
                title={color}
                style={{ background: color, borderRadius: `${spec.radius}rem` }}
                className="h-9 border border-foreground/15"
              >
                <span className="sr-only">{color}</span>
              </dd>
              <span aria-hidden className="mt-1 block">
                {name}
              </span>
            </div>
          ))}
          <div className="flex-1">
            <dt className="sr-only">Corners</dt>
            <dd
              style={{ borderRadius: `${spec.radius}rem` }}
              className="grid h-9 place-items-center border-2 border-foreground font-mono text-foreground"
            >
              {spec.radius}
            </dd>
            <span aria-hidden className="mt-1 block">
              Corners
            </span>
          </div>
        </dl>
      </Step>

      <Step at={STEP.installs} step={step} did="Installed the theme">
        <div className="mt-2 flex items-center rounded-lg border bg-background pl-3 font-mono text-xs">
          <code
            // Scrollable by keyboard, since the command is longer than the panel.
            tabIndex={step >= STEP.installs ? 0 : -1}
            aria-label="Install command"
            className="no-scrollbar min-w-0 flex-1 overflow-x-auto rounded-sm py-2 whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {command}
          </code>
          <CopyButton value={command} />
        </div>
      </Step>

      <Step
        at={STEP.checks}
        step={step}
        did={`All text passes contrast, ${contrast} at the lowest`}
      />

      <div
        data-shown={step >= STEP.done}
        className={cn(REVEAL, "mt-1 flex flex-col gap-3")}
      >
        <p className="min-h-[4lh] text-pretty">{reply}</p>
        <Wear scene={scene} />
      </div>
    </div>
  )
}

/** Hidden parts keep their place, but can't be focused or read out. */
const REVEAL =
  "transition-[opacity,translate,visibility] duration-250 ease-out data-[shown=false]:invisible data-[shown=false]:opacity-0 motion-safe:data-[shown=false]:translate-y-1.5"

function Step({
  at,
  step,
  did,
  children,
}: {
  at: number
  step: number
  did: React.ReactNode
  children?: React.ReactNode
}) {
  const busy = step === at
  return (
    <div data-shown={step >= at} className={cn(REVEAL, "flex gap-2.5")}>
      <span className="grid size-5 shrink-0 place-items-center">
        {busy ? (
          <Spinner className="size-3.5 [animation-duration:600ms]" />
        ) : (
          <CheckIcon aria-hidden className="size-4 text-success" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <span className="text-muted-foreground">{busy ? DOING[at] : did}</span>
        {children}
      </div>
    </div>
  )
}

/** Takes the theme out of the stage and onto the whole site, in the same mode. */
function Wear({ scene }: { scene: Scene }) {
  const { setTheme } = useTheme()
  const worn = useSiteQuery() === scene.siteQuery
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <Button
        variant={worn ? "secondary" : "default"}
        onClick={({ currentTarget }) =>
          applyTheme(scene.spec, originOf(currentTarget), () =>
            flushSync(() => setTheme(scene.look.mode))
          )
        }
      >
        {worn && <CheckIcon data-icon="inline-start" />}
        {worn ? "This site wears it" : "Wear it on this site"}
      </Button>
      <Button
        variant="link"
        className="px-0"
        render={<Link href={`/editor?${scene.siteQuery}`} prefetch={false} />}
      >
        Edit it
        <ArrowRightIcon data-icon="inline-end" />
      </Button>
    </div>
  )
}
