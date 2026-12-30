"use client"

import { ChevronDownIcon, Undo2Icon, UserMinusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { ACCESS, type Access, OWNER, PEOPLE } from "./settings-data"
import { Panel } from "./settings-parts"
import { ROLE_FILL } from "./settings-seats"

function PersonCard({
  person,
  access,
  onChange,
}: {
  person: (typeof PEOPLE)[number]
  access: Access | "owner" | null
  onChange: (access: Access | null) => void
}) {
  const first = person.name.split(" ")[0]
  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card">
      <div
        aria-hidden
        className={cn(
          "flex min-h-24 flex-1 items-end px-3 pb-1 headline text-6xl leading-none transition-colors",
          access ? ROLE_FILL[access] : "bg-muted text-muted-foreground"
        )}
      >
        {person.initials}
      </div>
      <div className="flex flex-col p-3">
        <p className="truncate font-semibold">{person.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {access ? person.role : "Leaves when you save"}
        </p>
        <div className="mt-2.5 flex h-8">
          {access === "owner" && (
            <p className="self-center font-medium">Full access</p>
          )}
          {access === null && (
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => onChange("viewer")}
            >
              <Undo2Icon data-icon="inline-start" />
              Keep {first}
            </Button>
          )}
          {access && access !== "owner" && (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Role of ${person.name}: ${ACCESS[access].label}`}
                className="flex w-full press items-center justify-between rounded-md border border-input px-2.5 text-sm font-medium outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-accent"
              >
                {ACCESS[access].label}
                <ChevronDownIcon className="size-4 opacity-60" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-60">
                <DropdownMenuGroup>
                  <DropdownMenuRadioGroup
                    value={access}
                    onValueChange={(value) => onChange(value as Access)}
                  >
                    {(Object.keys(ACCESS) as Access[]).map((value) => (
                      <DropdownMenuRadioItem key={value} value={value}>
                        <span>
                          <span className="block font-medium">
                            {ACCESS[value].label}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {ACCESS[value].text}
                          </span>
                        </span>
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onChange(null)}
                >
                  <UserMinusIcon />
                  Remove {first}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </li>
  )
}

/** Who was removed before stays on the page until the next save. */
export function PeoplePanel({
  team,
  saved,
  onChange,
}: {
  team: Record<string, Access | null>
  saved: Record<string, Access | null>
  onChange: (patch: Record<string, Access | null>) => void
}) {
  return (
    <Panel
      spot="people"
      className="rounded-xl border-0 bg-transparent p-0 text-foreground"
    >
      <ul className="grid h-full auto-rows-fr grid-cols-2 gap-3 @2xl:grid-cols-4">
        {PEOPLE.filter(
          (person) => person === OWNER || saved[person.name] !== null
        ).map((person) => (
          <PersonCard
            key={person.name}
            person={person}
            access={person === OWNER ? "owner" : team[person.name]}
            onChange={(access) =>
              onChange({
                /* Undo brings back the role from before. */
                [person.name]:
                  team[person.name] === null ? saved[person.name] : access,
              })
            }
          />
        ))}
      </ul>
    </Panel>
  )
}
