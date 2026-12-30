"use client"

import { EyeIcon, EyeOffIcon, KeyRoundIcon } from "lucide-react"
import { useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

import { PRIMARY } from "./parts"
import { CopyButton } from "./settings-copy"
import type { Act, ApiKey } from "./settings-live"
import { Panel, Segments, TextField } from "./settings-parts"

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"
const PREFIX = "fh_live_"

function newSecret() {
  const bytes = crypto.getRandomValues(new Uint8Array(20))
  return (
    PREFIX +
    Array.from(bytes, (byte) => LETTERS[byte % LETTERS.length]).join("")
  )
}

const RIGHTS = [
  { value: "read", label: "Read" },
  { value: "write", label: "Read and write" },
] as const

function CreatePanel({
  keys,
  onCreate,
}: {
  keys: ApiKey[]
  onCreate: (key: ApiKey) => void
}) {
  const [name, setName] = useState("")
  const [rights, setRights] = useState<"read" | "write">("read")
  const [tries, setTries] = useState(0)
  const taken = keys.some(
    (key) => key.name.toLowerCase() === name.trim().toLowerCase()
  )
  const error = !name.trim()
    ? "Name it after what will use it."
    : taken
      ? "Another key has this name."
      : undefined

  return (
    <Panel
      spot="new-key"
      className="border-primary-6 bg-primary-3 text-primary-12"
    >
      <form
        noValidate
        className="flex h-full flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setTries(tries + 1)
          if (error) return
          const secret = newSecret()
          onCreate({
            id: secret,
            name: name.trim(),
            secret,
            writes: rights === "write",
            used: "never",
          })
          setName("")
          setTries(0)
        }}
      >
        <TextField
          key={tries}
          label="New API key for"
          placeholder="Stock counter"
          value={name}
          error={error}
          defaultShown={tries > 0}
          maxLength={24}
          /* Leaving an empty field is fine. Only the button complains. */
          strict={false}
          onValueChange={setName}
          className="[&_[data-slot=field-error]]:font-medium [&_[data-slot=field-error]]:text-primary-12 [&_input]:border-primary-7 [&_input]:bg-card [&_input]:text-card-foreground"
        />
        <Segments
          tone="tint"
          label="Rights"
          options={[...RIGHTS]}
          value={rights}
          onValueChange={setRights}
        />
        <Button type="submit" className={`${PRIMARY} mt-auto`}>
          <KeyRoundIcon data-icon="inline-start" />
          Create key
        </Button>
      </form>
    </Panel>
  )
}

const onDark =
  "hover:bg-invert-foreground/15 hover:text-invert-foreground dark:hover:bg-invert-foreground/15"

function KeyRow({
  entry,
  shown,
  onShow,
  onRevoke,
}: {
  entry: ApiKey
  shown: boolean
  onShow: () => void
  onRevoke: () => void
}) {
  const { name, secret, writes, used } = entry
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-invert-foreground/10 p-3 transition-[opacity,translate] duration-200 ease-out motion-safe:starting:-translate-y-2 motion-safe:starting:opacity-0">
      <div className="min-w-52 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold">{name}</span>
          <span className="text-xs">
            {writes ? "Read and write" : "Read"}, used {used}
          </span>
        </p>
        <p className="mt-1 truncate font-mono text-sm">
          {shown ? secret : `${PREFIX}${"•".repeat(12)}${secret.slice(-4)}`}
        </p>
      </div>
      <div className="flex gap-1">
        <Button
          size="icon-sm"
          variant="ghost"
          className={onDark}
          aria-label={shown ? `Hide key ${name}` : `Show key ${name}`}
          onClick={onShow}
        >
          {shown ? <EyeOffIcon /> : <EyeIcon />}
        </Button>
        <CopyButton
          size="sm"
          variant="ghost"
          className={onDark}
          text={secret}
          label="Copy"
          name={`Copy key ${name}`}
        />
        <Button
          size="sm"
          className="bg-destructive text-background hover:bg-destructive/90 active:bg-destructive/80"
          aria-label={`Revoke key ${name}`}
          onClick={onRevoke}
        >
          Revoke
        </Button>
      </div>
    </li>
  )
}

export function KeysPanels({ keys, act }: { keys: ApiKey[]; act: Act }) {
  const [shown, setShown] = useState<string[]>([])
  const [revoking, setRevoking] = useState<ApiKey | null>(null)
  const [asking, setAsking] = useState(false)
  return (
    <>
      <CreatePanel
        keys={keys}
        onCreate={(key) => {
          /* A new key is shown once by itself. */
          setShown([...shown, key.id])
          act((live) => ({ keys: [key, ...live.keys] }), {
            text: `Created the key ${key.name}`,
            kind: "change",
          })
        }}
      />
      <Panel
        spot="keys"
        className="flex flex-col gap-3 border-invert bg-invert text-invert-foreground"
      >
        <h4 className="font-semibold">API keys</h4>
        {keys.length === 0 && (
          <p className="my-auto py-6 text-center">
            No keys. Nothing outside can reach your shop.
          </p>
        )}
        <ul className="flex flex-col gap-2">
          {keys.map((entry) => (
            <KeyRow
              key={entry.id}
              entry={entry}
              shown={shown.includes(entry.id)}
              onShow={() =>
                setShown(
                  shown.includes(entry.id)
                    ? shown.filter((id) => id !== entry.id)
                    : [...shown, entry.id]
                )
              }
              onRevoke={() => {
                setRevoking(entry)
                setAsking(true)
              }}
            />
          ))}
        </ul>
        {/* Keeps the name while it fades out. */}
        <AlertDialog open={asking} onOpenChange={setAsking}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Revoke {revoking?.name}?</AlertDialogTitle>
              <AlertDialogDescription>
                Whatever uses this key loses access to your shop at once. You
                can&apos;t bring a key back.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep it</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-background hover:bg-destructive/90 active:bg-destructive/80"
                onClick={() => {
                  setAsking(false)
                  if (!revoking) return
                  act(
                    (live) => ({
                      keys: live.keys.filter(({ id }) => id !== revoking.id),
                    }),
                    { text: `Revoked the key ${revoking.name}`, kind: "warn" }
                  )
                }}
              >
                Revoke key
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Panel>
    </>
  )
}
