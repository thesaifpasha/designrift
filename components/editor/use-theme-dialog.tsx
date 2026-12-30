"use client"

import { DialogClose, DialogContent } from "@ui-sdk/react/dialog"
import { Radio, RadioGroup } from "@ui-sdk/react/radio"
import { ChevronDownIcon, DownloadIcon, XIcon } from "lucide-react"
import { useId, useState } from "react"

import { CommandLine } from "@/components/command-line"
import { CopyButton } from "@/components/copy-button"
import { KeyButton } from "@/components/key-button"
import { SlidingTabs } from "@/components/sliding-tabs"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import {
  agentPrompt,
  BASES,
  createCommand,
  FRAMEWORKS,
  installCommand,
  THEME_FILE,
  THEME_FILE_IMPORT,
  tokensUrl,
  USES,
  type Artwork,
  type Base,
  type Framework,
  type Use,
} from "@/lib/commands"
import type { ColorFormat } from "@/lib/engine/format"
import { cn } from "@/lib/utils"
import { pressable, unfolding } from "@/lib/feel"

import { useEditor } from "./editor-provider"
import { disclosureIcon } from "./section"
import { makeFile, useThemeCss } from "./use-theme-facts"

const FORMATS: Record<ColorFormat, string> = {
  oklch: "OKLCH",
  hex: "HEX",
  hsl: "HSL for Tailwind v3",
}

const PLACES = [
  { value: "existing", label: "Existing project", Panel: ExistingProject },
  { value: "new", label: "New project", Panel: NewProject },
  { value: "agent", label: "Agent prompt", Panel: AgentPrompt },
  { value: "file", label: "Theme file", Panel: ThemeFile },
]

/** Files for tools that can't read CSS. Artwork without footage has no use for a LUT. */
const FILES = {
  palette: {
    name: "designrift.gpl",
    label: "Palette file",
    help: "The palette opens in Aseprite, Krita, GIMP and Inkscape, with the name of every token.",
  },
  lut: {
    name: "designrift.cube",
    label: "LUT",
    help: "The LUT grades footage by its brightness. Load it in DaVinci Resolve, Premiere Pro or OBS.",
  },
} as const

const ARTWORK: Record<Artwork, { about: string; file: keyof typeof FILES }> = {
  graphics: {
    about: "illustrations, posters, icons and photos",
    file: "palette",
  },
  film: { about: "footage, animations and titles", file: "lut" },
  game: { about: "scenes, sprites and the HUD", file: "palette" },
}

/** What somebody most likely colors, by the tab they are looking at. */
const USE_OF: Record<string, Use> = {
  graphics: "graphics",
  video: "film",
  game: "game",
}

/**
 * The way out: these colors, ready for a project, a tool or an agent. It hangs
 * from a fixed height, so everything stays put while the panels differ in size.
 */
export function UseThemeDialog({ tab }: { tab: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<KeyButton />}>
        <DownloadIcon
          aria-hidden
          strokeWidth={2.25}
          className="size-4.5 max-lg:hidden"
        />
        <span>
          Use <span className="max-[24rem]:hidden">these </span>colors
        </span>
      </DialogTrigger>
      <DialogOverlay className="animate-none! bg-foreground/20 backdrop-blur-none! transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0 dark:bg-background/70" />
      <DialogContent className={dialog}>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold tracking-tight">
            Use these colors
          </DialogTitle>
          <DialogDescription>
            One set of design tokens in light and dark, for anything that draws.
          </DialogDescription>
        </DialogHeader>
        <Ways first={USE_OF[tab] ?? "app"} />
        <DialogClose
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close"
              className="absolute top-4 right-4"
            />
          }
        >
          <XIcon />
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}

function Ways({ first }: { first: Use }) {
  const [use, setUse] = useState(first)
  return (
    <>
      <Choice
        label="What are you coloring?"
        options={USES}
        value={use}
        onChange={setUse}
      />
      {use === "app" ? (
        <Tabs defaultValue="existing" className="gap-5">
          <SlidingTabs
            label="Ways to use it"
            tabs={PLACES}
            className="h-9 text-xs *:px-1.5 sm:text-sm sm:*:flex-1"
          />
          {PLACES.map(({ value, Panel }) => (
            <TabsContent key={value} value={value} className="space-y-4">
              <Panel />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <ForArtwork use={use} />
      )}
    </>
  )
}

/** The tokens themselves, for what has no stylesheet to install them in. */
function ForArtwork({ use }: { use: Artwork }) {
  const { facts } = useEditor()
  const { about, file } = ARTWORK[use]
  const { name, label, help } = FILES[file]
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <p className={note}>
          For {about}. Paste this into Claude Code, Cursor or Codex, in the
          project you want to color.
        </p>
        <Prompt text={agentPrompt(facts.query, use)} />
      </div>
      <div className="space-y-3 border-t pt-5">
        <p className="font-medium">Or take the colors into your own tool</p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() =>
              void makeFile(facts.spec, file).then((text) =>
                download(text, name)
              )
            }
          >
            <DownloadIcon data-icon="inline-start" className={dropping} />
            {label}
          </Button>
          <CopyButton value={tokensUrl(facts.query)} variant="outline">
            Copy JSON address
          </CopyButton>
        </div>
        <p className={note}>
          {help} The JSON holds every token as hex, for code, engines and
          shaders.
        </p>
      </div>
    </div>
  )
}

function Prompt({ text }: { text: string }) {
  return (
    <>
      <p className="rounded-lg border bg-card p-4 font-mono text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-card-foreground">
        {text}
      </p>
      <CopyButton value={text} variant="default">
        Copy prompt
      </CopyButton>
    </>
  )
}

function ExistingProject() {
  const { facts } = useEditor()
  return (
    <>
      <p className={note}>
        For a project that already uses shadcn/ui. It sets the colors and the
        corner radius in your global stylesheet. Your components stay as they
        are.
      </p>
      <CommandLine command={installCommand(facts.query)} />
    </>
  )
}

function NewProject() {
  const { facts } = useEditor()
  const [framework, setFramework] = useState<Framework>("next")
  const [base, setBase] = useState<Base>("ui-sdk")
  return (
    <>
      <p className={note}>
        Creates an app with shadcn/ui set up and this theme in place.
      </p>
      <Choice
        label="Framework"
        options={FRAMEWORKS}
        value={framework}
        onChange={setFramework}
      />
      {framework === "laravel" ? (
        <p className={note}>
          Needs the Laravel installer. Its React starter comes with Radix UI
          components.
        </p>
      ) : (
        <Choice
          label="Components built on"
          options={BASES}
          value={base}
          onChange={setBase}
        />
      )}
      <CommandLine command={createCommand(facts.query, framework, base)} />
    </>
  )
}

function AgentPrompt() {
  const { facts } = useEditor()
  return (
    <>
      <p className={note}>
        Paste this into Claude Code, Cursor or Codex, in the project you want to
        change.
      </p>
      <Prompt text={agentPrompt(facts.query)} />
    </>
  )
}

function ThemeFile() {
  const { facts } = useEditor()
  const css = useThemeCss(facts.spec, "oklch")
  return (
    <>
      <p className={note}>
        For when you would rather not run a command. One file brings the whole
        theme and overrides the colors you have now.
      </p>
      <ol className="space-y-5">
        <Step title={`Download ${THEME_FILE}`}>
          <Button disabled={!css} onClick={() => css && download(css)}>
            <DownloadIcon data-icon="inline-start" className={dropping} />
            Download
          </Button>
        </Step>
        <Step title="Put it next to your global stylesheet">
          <p className={note}>
            That is the file with the Tailwind import, often globals.css or
            index.css.
          </p>
        </Step>
        <Step title="Add this line there, below the other imports">
          <CommandLine prompt={false} command={THEME_FILE_IMPORT} />
          <p className={note}>Remove the line and your old look is back.</p>
        </Step>
      </ol>
      <Collapsible className="border-t pt-2">
        <CollapsibleTrigger className="group -mx-2 flex items-center gap-1.5 rounded-md px-2 py-1.5 text-muted-foreground transition-colors duration-150 outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring active:bg-accent-active">
          Copy the file instead, or get it for Tailwind v3
          <ChevronDownIcon className={disclosureIcon} />
        </CollapsibleTrigger>
        <CollapsibleContent className={cn(unfolding, "-mx-1")}>
          <div className="space-y-4 px-1 pt-3 pb-1">
            <FileContents />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </>
  )
}

function Step({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <li className="space-y-2">
      <p className="font-medium">{title}</p>
      {children}
    </li>
  )
}

/** The whole stylesheet in any color format. */
function FileContents() {
  const { facts } = useEditor()
  const [format, setFormat] = useState<ColorFormat>("oklch")
  const css = useThemeCss(facts.spec, format)
  return (
    <>
      <Choice
        label="Color format"
        options={FORMATS}
        value={format}
        onChange={setFormat}
      />
      <pre
        tabIndex={0}
        aria-label="Theme file"
        className="h-48 scrollbar-thin overflow-auto rounded-lg border bg-card p-4 font-mono text-xs leading-relaxed text-card-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        {css}
      </pre>
      <div className="flex gap-2">
        <CopyButton value={css ?? ""} disabled={!css} variant="outline">
          Copy file
        </CopyButton>
        <Button
          variant="ghost"
          disabled={!css}
          onClick={() => css && download(css)}
        >
          <DownloadIcon data-icon="inline-start" className={dropping} />
          Download this format
        </Button>
      </div>
    </>
  )
}

/** A short list where one option is always chosen. */
function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Record<T, string>
  value: T
  onChange: (value: T) => void
}) {
  const id = useId()
  return (
    <div className="space-y-2">
      <p id={id} className="font-medium">
        {label}
      </p>
      <RadioGroup
        aria-labelledby={id}
        value={value}
        onValueChange={(next) => next && onChange(next as T)}
        className="flex flex-wrap gap-2"
      >
        {(Object.keys(options) as T[]).map((option) => (
          <Radio
            key={option}
            value={option}
            className={cn(
              pressable,
              "h-8 rounded-md border px-3 text-sm outline-none hover:border-border-hover focus-visible:ring-3 focus-visible:ring-ring active:bg-accent-active data-checked:border-primary data-checked:bg-accent data-checked:text-accent-foreground"
            )}
          >
            {options[option]}
          </Radio>
        ))}
      </RadioGroup>
    </div>
  )
}

function download(text: string, name: string = THEME_FILE) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }))
  const link = document.createElement("a")
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

const note = "max-w-[65ch] text-pretty text-muted-foreground"

/** The arrow follows the press downwards. */
const dropping =
  "transition-[translate] duration-160 ease-out group-active/button:translate-y-0.5 motion-reduce:transition-none motion-reduce:group-active/button:translate-y-0"

/** Grows from the button in the top bar. On phones it comes up from the edge. */
const dialog =
  "fixed left-1/2 grid max-h-[min(90dvh,48rem)] w-full -translate-x-1/2 grid-cols-[minmax(0,1fr)] content-start gap-6 overflow-y-auto bg-popover text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none transition-[scale,translate,opacity] motion-reduce:transition-[opacity] max-sm:bottom-0 max-sm:rounded-t-xl max-sm:p-5 max-sm:duration-400 max-sm:ease-drawer max-sm:data-ending-style:translate-y-full max-sm:data-ending-style:duration-250 max-sm:data-starting-style:translate-y-full sm:top-[8vh] sm:max-w-2xl sm:origin-top-right sm:rounded-xl sm:p-6 sm:duration-200 sm:ease-out sm:data-ending-style:scale-97 sm:data-ending-style:opacity-0 sm:data-ending-style:duration-150 sm:data-starting-style:scale-97 sm:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:opacity-0"
