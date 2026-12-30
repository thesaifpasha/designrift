"use client"

import { MailIcon, SendIcon, XIcon } from "lucide-react"
import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { PRIMARY } from "./parts"
import { ACCESS, type Access, isEmail, planOf } from "./settings-data"
import type { Invite, SettingsState } from "./settings-live"
import type { Go } from "./settings-nav"
import { Panel, Segments } from "./settings-parts"
import { PeoplePanel } from "./settings-people"
import { SeatsPanel } from "./settings-seats"

const ROLES = (Object.keys(ACCESS) as Access[]).map((value) => ({
  value,
  label: ACCESS[value].label,
}))

function InvitePanel({
  invites,
  full,
  onInvite,
  go,
}: {
  invites: Invite[]
  full: boolean
  onInvite: (invite: Invite) => void
  go: Go
}) {
  const id = useId()
  const [email, setEmail] = useState("")
  const [access, setAccess] = useState<Access>("editor")
  const [error, setError] = useState<string | null>(null)

  function send(event: React.FormEvent) {
    event.preventDefault()
    const address = email.trim().toLowerCase()
    if (!isEmail(address)) {
      return setError("Use an address like name@shop.com.")
    }
    if (invites.some((invite) => invite.email === address)) {
      return setError("This person already has an invitation.")
    }
    onInvite({ email: address, access, sent: "just now" })
    setEmail("")
    setError(null)
  }

  return (
    <Panel
      spot="invite"
      className="border-primary-6 bg-primary-3 text-primary-12"
    >
      {full ? (
        <div className="flex h-full flex-col items-start justify-between gap-4">
          <p className="headline text-3xl leading-none">
            Every seat is taken
            <span className="mt-2 block font-sans text-sm leading-normal font-normal tracking-normal">
              Take back an invitation, or take a plan with more seats.
            </span>
          </p>
          <Button className={PRIMARY} onClick={() => go("billing", "compare")}>
            Compare plans
          </Button>
        </div>
      ) : (
        <form noValidate onSubmit={send} className="grid gap-3">
          <Field className="gap-1.5">
            <FieldLabel htmlFor={id} className="font-semibold">
              Invite someone by email
            </FieldLabel>
            <div className="flex gap-2">
              <Input
                id={id}
                type="email"
                value={email}
                placeholder="name@shop.com"
                autoComplete="off"
                maxLength={48}
                aria-invalid={!!error || undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setError(null)
                }}
                className="border-primary-7 bg-card text-card-foreground dark:bg-card"
              />
              <Button type="submit" className={PRIMARY}>
                <SendIcon data-icon="inline-start" />
                Invite
              </Button>
            </div>
            {error && (
              <FieldError
                id={`${id}-error`}
                className="text-xs font-medium text-primary-12"
              >
                {error}
              </FieldError>
            )}
          </Field>
          <Segments
            tone="tint"
            label="Role"
            options={ROLES}
            value={access}
            onValueChange={setAccess}
          />
          <p className="text-xs">{ACCESS[access].text}.</p>
        </form>
      )}
    </Panel>
  )
}

function PendingPanel({
  invites,
  onResend,
  onWithdraw,
}: {
  invites: Invite[]
  onResend: (email: string) => void
  onWithdraw: (email: string) => void
}) {
  return (
    <Panel
      spot="pending"
      className="flex flex-col bg-secondary text-secondary-foreground"
    >
      <h4 className="font-semibold">Waiting for an answer</h4>
      {invites.length === 0 && (
        <p className="py-4">Nobody has an open invitation.</p>
      )}
      <ul className="mt-3 flex flex-col gap-2">
        {invites.map(({ email, access, sent }) => (
          <li
            key={email}
            className="flex items-center gap-2.5 rounded-lg bg-card p-2 text-card-foreground transition-[opacity,translate] duration-200 ease-out motion-safe:starting:-translate-y-1 motion-safe:starting:opacity-0"
          >
            <span
              aria-hidden
              className="grid size-9 shrink-0 place-items-center rounded-md bg-highlight text-highlight-foreground"
            >
              <MailIcon className="size-4" />
            </span>
            <span className="mr-auto min-w-0">
              <span className="block truncate font-medium">{email}</span>
              <span className="block text-xs text-muted-foreground">
                {ACCESS[access].label}, sent {sent}
              </span>
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={sent === "just now"}
              onClick={() => onResend(email)}
            >
              Send again
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Take back the invitation for ${email}`}
              onClick={() => onWithdraw(email)}
            >
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      {/* Fills the column that is as tall as the team next to it. */}
      <svg
        viewBox="0 0 120 80"
        aria-hidden
        className="mt-auto hidden w-full pt-6 @6xl:block"
      >
        <rect width="120" height="80" rx="6" className="fill-highlight" />
        <path
          d="M0 74L46 36h28l46 38v2a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4z"
          className="fill-highlight-active"
        />
        <path
          d="M3 5l49 41a12 12 0 0 0 16 0l49-41"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          className="stroke-highlight-foreground"
        />
      </svg>
    </Panel>
  )
}

export function TeamSection({
  draft,
  saved,
  live: { invites },
  change,
  act,
  go,
}: SettingsState & { go: Go }) {
  const { people: seats } = planOf(saved.billing.plan)
  const used =
    1 +
    Object.values(draft.team).filter((access) => access !== null).length +
    invites.length

  return (
    <div className="grid flex-1 gap-3 @2xl:grid-cols-2 @2xl:grid-rows-[auto_auto_1fr] @6xl:grid-cols-[24rem_minmax(0,1fr)] @6xl:grid-rows-[auto_auto_1fr]">
      <div className="@2xl:col-span-2 @6xl:col-span-1 @6xl:col-start-2 @6xl:row-start-1">
        <SeatsPanel
          team={draft.team}
          invites={invites}
          seats={seats}
          used={used}
        />
      </div>
      <InvitePanel
        invites={invites}
        full={used >= seats}
        go={go}
        onInvite={(invite) =>
          act(({ invites: now }) => ({ invites: [invite, ...now] }), {
            text: `Invited ${invite.email}`,
            kind: "change",
          })
        }
      />
      <div className="grid @6xl:row-span-2 @6xl:row-start-2">
        <PendingPanel
          invites={invites}
          onResend={(email) =>
            act(({ invites: now }) => ({
              invites: now.map((invite) =>
                invite.email === email
                  ? { ...invite, sent: "just now" }
                  : invite
              ),
            }))
          }
          onWithdraw={(email) =>
            act(
              ({ invites: now }) => ({
                invites: now.filter((invite) => invite.email !== email),
              }),
              { text: `Took back the invitation for ${email}`, kind: "change" }
            )
          }
        />
      </div>
      <div className="grid @2xl:col-span-2 @6xl:col-span-1 @6xl:row-span-2 @6xl:row-start-2">
        <PeoplePanel
          team={draft.team}
          saved={saved.team}
          onChange={(patch) => change("team", patch)}
        />
      </div>
    </div>
  )
}
