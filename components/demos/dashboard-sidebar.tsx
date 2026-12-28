"use client"

import {
  ChevronsUpDownIcon,
  InboxIcon,
  LayoutGridIcon,
  PackageIcon,
  SettingsIcon,
  TagIcon,
  UsersIcon,
} from "lucide-react"
import { useState } from "react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { Initials } from "./parts"

const TEAMS = [
  { name: "Fernhill", detail: "Online shop" },
  { name: "Fernhill Trade", detail: "Wholesale" },
  { name: "Fernhill Studio", detail: "Workshop" },
]

const NAV = [
  { label: "Overview", icon: LayoutGridIcon },
  { label: "Orders", icon: PackageIcon, count: 12 },
  { label: "Products", icon: TagIcon },
  { label: "Customers", icon: UsersIcon },
  { label: "Inbox", icon: InboxIcon, count: 3 },
  { label: "Settings", icon: SettingsIcon },
]

const row =
  "flex h-9 w-full items-center gap-2.5 rounded-md px-2 text-left text-sm outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-accent-active active:text-accent-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring/50"
/** Read out when the sidebar is only icons, on screen when there is room. */
const wide = "sr-only @5xl:not-sr-only"

export function DashboardSidebar() {
  const [team, setTeam] = useState(TEAMS[0].name)
  const [active, setActive] = useState(NAV[0].label)
  const owner = data.team[0]
  const current = TEAMS.find((entry) => entry.name === team) ?? TEAMS[0]

  return (
    <aside className="hidden w-14 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-2.5 text-sidebar-foreground @2xl:flex @5xl:w-56 @5xl:p-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(row, "h-11 rounded-lg px-1 @5xl:px-2")}
        >
          <span
            aria-hidden
            className="grid size-7 shrink-0 place-items-center rounded-[min(var(--radius-md),0.5rem)] bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground"
          >
            {current.name.split(" ").at(-1)?.[0]}
          </span>
          <span className={cn(wide, "@5xl:min-w-0 @5xl:flex-1")}>
            <span className="block truncate leading-tight font-semibold">
              {current.name}
            </span>
            <span className="block truncate text-xs opacity-75">
              {current.detail}
            </span>
          </span>
          <ChevronsUpDownIcon className="hidden size-4 opacity-60 @5xl:block" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-50">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Teams</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={team} onValueChange={setTeam}>
              {TEAMS.map(({ name }) => (
                <DropdownMenuRadioItem key={name} value={name}>
                  {name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <nav aria-label="Shop" className="mt-4 flex flex-1 flex-col gap-0.5">
        {NAV.map(({ label, icon: Icon, count }) => (
          <button
            key={label}
            type="button"
            aria-current={active === label ? "page" : undefined}
            onClick={() => setActive(label)}
            className={cn(
              row,
              "justify-center aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-sidebar-accent-foreground @5xl:justify-start",
              label === "Settings" && "mt-auto"
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span className={wide}>{label}</span>
            {count && (
              <span className={cn(wide, "text-xs tabular-nums @5xl:ml-auto")}>
                {count}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-2 flex items-center gap-2.5 border-t border-sidebar-border pt-3 @5xl:px-2">
        <Initials className="bg-sidebar-accent text-sidebar-accent-foreground">
          {owner.initials}
        </Initials>
        <span className="hidden min-w-0 @5xl:block">
          <span className="block truncate text-sm leading-tight font-medium">
            {owner.name}
          </span>
          <span className="block text-xs opacity-75">{owner.role}</span>
        </span>
      </div>
    </aside>
  )
}
