import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"
import { Activity } from "react"

import { CopyButton } from "@/components/copy-button"
import { AgentStage } from "@/components/home/agent-stage"
import {
  Closing,
  FilmWall,
  InstallTabs,
  Interfaces,
  PromptWall,
  Scale,
} from "@/components/home/below-fold"
import { Faq, FAQ_FACTS } from "@/components/home/faq"
import { HeroBoard } from "@/components/home/hero-board"
import {
  NowWearing,
  ResetTheme,
  SiteMark,
  type PresetIndex,
} from "@/components/home/now-wearing"
import { LateThemeBar } from "@/components/home/late-theme-bar"
import { WakeWhenNear } from "@/components/home/wake-when-near"
import { PresetRows } from "@/components/home/preset-rows"
import { KeyLink } from "@/components/key-button"
import { JsonLd } from "@/components/site/json-ld"
import { Button } from "@/components/ui/button"
import { agentPrompt } from "@/lib/commands"
import { specToParams } from "@/lib/engine/spec"
import { PRESETS, findPreset } from "@/lib/engine/presets"
import { PROMPTS } from "@/lib/prompts"
import { pageMetadata } from "@/lib/seo/metadata"
import { homeSchema } from "@/lib/seo/schema"
import { SITE_DESCRIPTION } from "@/lib/site"
import { createSwatch } from "@/lib/swatch"
import { cn } from "@/lib/utils"

const sectionTitle =
  "headline text-poster [--text-poster:calc(var(--text-hero)*0.9)]"

/** As different from each other as themes get, to put on below the films. */
const LOOKS = [
  "designrift",
  "claude",
  "ikea",
  "spotify",
  "vercel",
  "stripe",
  "clickhouse",
  "game-boy",
]

/** How many of the most popular presets move past. The editor has the rest. */
const ON_THE_BELT = 64

/** Deals items into rows like cards, so neighbors come from different families. */
function deal<T>(items: T[], rows: number): T[][] {
  return Array.from({ length: rows }, (_, row) =>
    items.filter((_, i) => i % rows === row)
  )
}

export const metadata = pageMetadata({
  title: "designrift: Design Token Generator for AI Agents",
  markdown: "/index.md",
  description: SITE_DESCRIPTION,
  path: "/",
})

export default function HomePage() {
  const looks = LOOKS.flatMap((slug) =>
    PRESETS.filter((preset) => preset.slug === slug)
  ).map(({ name, spec }) => createSwatch(name, spec))
  const popular = PRESETS.slice(0, ON_THE_BELT).map(({ name, spec }) =>
    createSwatch(name, spec)
  )
  const index: PresetIndex = Object.fromEntries(
    PRESETS.map(({ name, slug, spec }) => [
      specToParams(spec).toString(),
      { name, slug },
    ])
  )
  const prompts = PROMPTS.flatMap(([text, slug]) => {
    const preset = findPreset(slug)
    return preset
      ? [{ text, swatch: createSwatch(preset.name, preset.spec) }]
      : []
  })

  return (
    <>
      <JsonLd data={homeSchema(FAQ_FACTS)} />
      <section>
        <div className="-mt-16 grid min-h-svh grid-rows-[1fr_auto] [--hero-inset:4rem]">
          <Activity>
            <HeroBoard
              start={
                <>
                  <SiteMark className="size-5 shrink-0" />
                  <NowWearing presets={index} />
                  <ResetTheme />
                </>
              }
              end={
                <Button
                  variant="ghost"
                  render={<Link href="/editor#presets" />}
                >
                  All {PRESETS.length} presets
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              }
            />
          </Activity>
          <div id="popular-presets" className="min-w-0 pt-3 pb-2 sm:pt-5">
            <Activity>
              <PresetRows rows={deal(popular, 2)} />
            </Activity>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center px-5 text-center sm:mt-16">
          <h1 className="headline text-hero">
            <span className="block">The coloring engine</span>{" "}
            <span className="block">for AI agents.</span>
          </h1>
          <p className="mt-8 max-w-[62rem] text-[1.375rem] leading-snug text-balance text-muted-foreground sm:mt-9 sm:text-2xl lg:text-[1.75rem]">
            {SITE_DESCRIPTION}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4 sm:mt-10">
            <KeyLink
              href="/editor"
              className="h-14 text-lg sm:h-16 sm:px-9 sm:text-xl"
            >
              Open the editor
            </KeyLink>
            <CopyButton
              variant="outline"
              className="h-14 px-5 text-lg has-data-[icon=inline-start]:pl-4 max-[23rem]:text-base sm:h-16 sm:px-8 sm:text-xl sm:has-data-[icon=inline-start]:pl-7"
              value={agentPrompt()}
            >
              Copy prompt for your agent
            </CopyButton>
          </div>
        </div>
      </section>

      <Section
        id="one-color"
        className="below-fold-[58rem] lg:below-fold-[63.5rem]"
        title="One color does every job"
        text="Your color grows into 12 steps, and each step gets a job: page, card, border, button, text. A color with a job is a design token. Point at a step to see where it works, or at anything in the order to see which steps it uses."
      >
        <Scale />
      </Section>

      <section
        id="graphics"
        className="py-28 below-fold-[66.5rem] sm:py-40 lg:below-fold-[69rem]"
      >
        <Heading
          title="If you can see it, you can color it"
          text="An app asks for primary. So can a brush, a thread of wool or a lamp. Nine techniques share one set of tokens here, and all of them change color while they play. Press a small screen to make it large, or put on another theme below."
        />
        <FilmWall themes={looks} />
      </section>

      <Section
        id="interfaces"
        className="below-fold-[164rem] lg:below-fold-[123.5rem]"
        title="Color the app, not just the buttons"
        text="Agents, forms, charts and timelines all draw from the same few tokens. Let the agent build a shop page, move a bar in the plan, then pick another preset and watch everything follow."
      >
        <Interfaces />
      </Section>

      <section
        id="agents"
        className="py-28 below-fold-[117rem] sm:py-40 lg:below-fold-[96rem]"
      >
        <Heading
          title="Give your agent a mood"
          text={
            <>
              Ask for a late-night jazz club or a sunny record shop. Your agent
              picks a starting color. designrift calculates the rest, from the
              play button to the album covers.{" "}
              <Link href="/docs/agents" className="text-foreground underline">
                Read the agent guide
              </Link>
              .
            </>
          }
        />
        <AgentStage />
        <div className="mx-auto mt-16 grid max-w-7xl gap-x-16 gap-y-6 px-5 sm:mt-20 sm:px-8 lg:grid-cols-[2fr_3fr]">
          <div>
            <h3 className="headline text-2xl">Your turn</h3>
            <p className="mt-3 max-w-md text-pretty text-muted-foreground">
              A theme is an address, so anything that can run a command can use
              it. These commands install <NowWearing presets={index} />, the
              theme this page is wearing.
            </p>
          </div>
          <div className="min-w-0">
            <InstallTabs presets={index} />
          </div>
        </div>
      </section>

      <section className="py-28 below-fold-[44rem] sm:py-40 lg:below-fold-[54rem]">
        <Heading
          title="Say what it should feel like"
          text="Things you could ask for, and the theme each one gets. Press one to wear it."
        />
        <PromptWall rows={deal(prompts, 2)} />
      </section>

      <section
        id="about"
        className="py-28 below-fold-[20rem] sm:py-40 lg:below-fold-[25.5rem]"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className={cn(sectionTitle, "max-w-[12ch]")}>
            It started with a JSON file
          </h2>
          <div className="mt-6 sm:mt-10 lg:ml-[50%]">
            <p className="text-lg text-pretty text-muted-foreground sm:text-xl">
              Saif Pasha once rebranded a 200-screen app in about two hours. The
              design tokens that made it possible became the starting point for
              designrift.
            </p>
            <Button
              variant="secondary"
              size="lg"
              className="mt-7"
              render={<Link href="/about" />}
            >
              Read the story
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </section>

      <section
        id="questions"
        className="mx-auto max-w-7xl space-y-12 px-5 py-28 below-fold-[68rem] sm:space-y-16 sm:px-8 sm:py-40 lg:below-fold-[65rem]"
      >
        <h2 className={sectionTitle}>Questions</h2>
        <div className="lg:ml-[25%]">
          <WakeWhenNear>
            <Faq />
          </WakeWhenNear>
        </div>
      </section>

      <Closing />
      <LateThemeBar presets={index} popular={popular} />
    </>
  )
}

function Section({
  id,
  className,
  title,
  text,
  children,
}: {
  id: string
  className: string
  title: string
  text: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section id={id} className={cn("py-28 sm:py-40", className)}>
      <Heading title={title} text={text} />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">{children}</div>
    </section>
  )
}

function Heading({ title, text }: { title: string; text: React.ReactNode }) {
  return (
    <div className="mx-auto mb-14 max-w-7xl px-5 sm:mb-20 sm:px-8">
      <h2 className={sectionTitle}>{title}</h2>
      <p className="mt-6 text-lg text-pretty text-muted-foreground sm:mt-10 sm:text-xl lg:ml-[50%]">
        {text}
      </p>
    </div>
  )
}
