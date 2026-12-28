"use client"

import { DownloadIcon } from "lucide-react"

import { CommandLine } from "@/components/command-line"
import { SlidingTabs } from "@/components/sliding-tabs"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import {
  SKILL_COMMAND,
  THEME_FILE,
  THEME_FILE_IMPORT,
  createCommand,
  installCommand,
} from "@/lib/commands"
import { SITE_URL } from "@/lib/site"
import { useSiteQuery } from "@/lib/theme-store"

import type { PresetIndex } from "./now-wearing"

const WAYS = [
  { value: "command", label: "Command" },
  { value: "file", label: "Theme file" },
  { value: "new", label: "New project" },
  { value: "skill", label: "Agent skill" },
  { value: "url", label: "API" },
]

/** Ways to install the theme this page is wearing, simplest first. */
export function InstallTabs({ presets }: { presets: PresetIndex }) {
  const query = useSiteQuery()
  return (
    <Tabs defaultValue="command" className="gap-4">
      <SlidingTabs
        label="Ways to install"
        tabs={WAYS}
        className="no-scrollbar h-10 w-fit max-w-full overflow-x-auto text-sm *:px-3"
      />

      <Way
        value="command"
        text="For a project that has shadcn/ui. It swaps the colors in your stylesheet, and your components stay exactly as they are. Run it with another theme to change again."
      >
        <CommandLine command={installCommand(query, presets[query]?.slug)} />
      </Way>
      <Way
        value="file"
        text="Nothing to run. Put the file next to your global stylesheet and add this line below the other imports. Remove the line and the old colors are back."
      >
        <Button
          render={<a href={`/api/theme.css?${query}`} download={THEME_FILE} />}
        >
          <DownloadIcon data-icon="inline-start" />
          Download {THEME_FILE}
        </Button>
        <CommandLine prompt={false} command={THEME_FILE_IMPORT} />
      </Way>
      <Way
        value="new"
        text="Starts a Next.js app that already wears the theme. Vite, TanStack Start, React Router, Astro and Laravel work too."
      >
        <CommandLine command={createCommand(query)} />
      </Way>
      <Way
        value="skill"
        text="Teaches Claude Code, Codex, Cursor and other agents to turn a description into a theme and put it in place."
      >
        <CommandLine command={SKILL_COMMAND} />
      </Way>
      <Way
        value="url"
        text="Answers with every color in both modes, the contrast of each text pair, and the command to install it."
      >
        <CommandLine command={`curl "${SITE_URL}/api/theme?${query}"`} />
      </Way>
    </Tabs>
  )
}

function Way({
  value,
  text,
  children,
}: {
  value: string
  text: string
  children: React.ReactNode
}) {
  return (
    <TabsContent value={value} className="space-y-4">
      {children}
      <p className="max-w-lg text-base text-pretty text-muted-foreground">
        {text}
      </p>
    </TabsContent>
  )
}
