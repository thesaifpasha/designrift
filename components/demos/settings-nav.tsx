"use client"

import { ChevronsUpDownIcon } from "lucide-react"
import { useState } from "react"

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { PRIMARY } from "./parts"
import { type Changes, clockTime, type Shop, TODAY } from "./settings-data"
import { ShopLogo } from "./settings-parts"
import { FINDABLE, type SectionId, SECTIONS } from "./settings-sections"

export type Go = (section: SectionId, spot?: string) => void

/** Finds single settings. Enter jumps to the first one. */
function SettingsSearch({ go }: { go: Go }) {
  const [query, setQuery] = useState("")
  const searching = query.trim() !== ""
  return (
    <Command
      query={query}
      onQueryChange={setQuery}
      filter="contains"
      onKeyDown={(event) => event.key === "Escape" && setQuery("")}
      className="relative z-20 h-auto overflow-visible bg-transparent p-0"
    >
      <CommandInput placeholder="Find a setting" />
      <div
        className={cn(
          "absolute top-full right-0 mt-1 w-64 rounded-lg border bg-popover p-1 text-popover-foreground @4xl:w-full",
          !searching && "hidden"
        )}
      >
        <CommandList>
          {FINDABLE.map(({ section, spot, label, words }) => {
            const place = SECTIONS.find(({ id }) => id === section)?.label ?? ""
            return (
              <CommandItem
                key={label}
                value={label}
                label={label}
                keywords={[...words, place]}
                onSelect={() => {
                  setQuery("")
                  go(section, spot)
                }}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{label}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {place}
                  </span>
                </span>
              </CommandItem>
            )
          })}
        </CommandList>
        <CommandEmpty>No setting by that name.</CommandEmpty>
      </div>
    </Command>
  )
}

function ChangeCount({ count }: { count?: number }) {
  if (!count) return null
  return (
    <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-highlight px-1.5 text-xs font-medium text-highlight-foreground tabular-nums">
      {count}
      <span className="sr-only"> unsaved</span>
    </span>
  )
}

/** A list beside the settings, or one button above them when it is narrow. */
export function SettingsNav({
  section,
  changes,
  shop,
  paused,
  go,
}: {
  section: SectionId
  changes: Changes
  shop: Shop
  paused: boolean
  go: Go
}) {
  const current = SECTIONS.find(({ id }) => id === section) ?? SECTIONS[0]
  const today = shop.hours[TODAY]
  return (
    <div className="grid shrink-0 grid-cols-2 items-center gap-2 p-3 pb-0 @4xl:flex @4xl:w-60 @4xl:flex-col @4xl:items-stretch @4xl:gap-3 @4xl:pr-0 @4xl:pb-3">
      <h2 className="sr-only headline text-3xl leading-none @4xl:not-sr-only @4xl:px-1 @4xl:pt-1">
        Settings
      </h2>
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(
            PRIMARY,
            "flex h-10 min-w-0 press items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 @4xl:hidden"
          )}
        >
          <current.icon className="size-4 shrink-0" />
          <span className="truncate">{current.label}</span>
          <ChevronsUpDownIcon className="ml-auto size-4 shrink-0 opacity-70" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-56">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <DropdownMenuItem key={id} className="h-9" onClick={() => go(id)}>
              <Icon />
              {label}
              <ChangeCount count={changes[id]} />
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <SettingsSearch go={go} />

      <nav
        aria-label="Settings"
        className="hidden flex-1 flex-col gap-1 @4xl:flex"
      >
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={id === section ? "page" : undefined}
            onClick={() => go(id)}
            className={cn(
              "flex h-10 press items-center gap-2.5 rounded-lg px-3 text-left text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              id === section
                ? "bg-primary text-primary-foreground"
                : "hover:bg-accent hover:text-accent-foreground active:bg-accent-active"
            )}
          >
            <Icon className="size-4 shrink-0" />
            {label}
            <ChangeCount count={changes[id]} />
          </button>
        ))}
      </nav>

      <div className="hidden items-center gap-3 rounded-xl border border-primary-6 bg-primary-3 p-3 text-sm text-primary-12 @4xl:flex">
        <ShopLogo shop={shop} className="size-11" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{shop.name || "No name"}</p>
          <p className="truncate text-xs">
            {paused
              ? "Paused"
              : today.open
                ? `Open until ${clockTime(today.to)}`
                : "Closed today"}
          </p>
        </div>
      </div>
    </div>
  )
}
