"use client"

import { LockIcon, LockOpenIcon, RefreshCwIcon } from "lucide-react"
import { useId, useState } from "react"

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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { cn } from "@/lib/utils"

import { CopyButton } from "./settings-copy"
import type { Act } from "./settings-live"
import { Panel } from "./settings-parts"

/** The app on the drawn phone walks through these. */
const CODES = ["482913", "175064", "930427", "268551"]
const BACKUP = ["7QF4-M2KD", "W9XA-3HTB", "PL6C-84RV", "ZN5E-Y1GS"]
const pretty = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`

/** A phone that stands on the lower edge of the panel. */
function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-60 flex-col rounded-t-2xl border-8 border-b-0 border-invert bg-card px-4 pt-3 text-card-foreground @2xl:mx-0 @2xl:h-full @6xl:max-w-80">
      <span aria-hidden className="mx-auto h-1.5 w-12 rounded-full bg-muted" />
      {children}
    </div>
  )
}

function Setup({
  onDone,
  onCancel,
}: {
  onDone: () => void
  onCancel: () => void
}) {
  const id = useId()
  const [turn, setTurn] = useState(0)
  const [typed, setTyped] = useState("")
  const [wrong, setWrong] = useState(false)
  const code = CODES[turn % CODES.length]

  return (
    <>
      <div className="flex flex-1 flex-col justify-between gap-5 pb-4 @2xl:pb-5">
        <div>
          <label htmlFor={id} className="font-medium">
            Two-step sign-in
          </label>
          <p className="mt-1 headline text-4xl leading-none @2xl:text-5xl">
            Type the code
            <br />
            from the phone
          </p>
        </div>
        <div>
          <InputOTP
            id={id}
            value={typed}
            aria-invalid={wrong || undefined}
            aria-describedby={`${id}-note`}
            onValueChange={(value) => {
              setTyped(value)
              setWrong(false)
            }}
            onValueCommit={(value) => {
              if (value === code) return onDone()
              setWrong(true)
              setTyped("")
            }}
          >
            <InputOTPGroup>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="h-14 w-11 border-highlight-foreground bg-card headline text-3xl text-card-foreground @2xl:w-13 dark:bg-card"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <p id={`${id}-note`} aria-live="polite" className="mt-2 font-medium">
            {wrong
              ? "That is not the code on the phone. Try again."
              : "Six digits. It checks them by itself."}
          </p>
        </div>
        <Button
          variant="ghost"
          className="-ml-2.5 w-fit hover:bg-highlight-active hover:text-highlight-foreground dark:hover:bg-highlight-active"
          onClick={onCancel}
        >
          Not now
        </Button>
      </div>
      <Phone>
        <p className="mt-6 text-xs font-medium text-muted-foreground">
          Fernhill
        </p>
        <p className="headline text-5xl leading-none whitespace-nowrap tabular-nums">
          {pretty(code)}
        </p>
        <Button
          size="sm"
          variant="outline"
          className="my-6 w-fit"
          onClick={() => setTurn(turn + 1)}
        >
          <RefreshCwIcon data-icon="inline-start" />
          Next code
        </Button>
      </Phone>
    </>
  )
}

/** The big lock. Closed it shows the backup codes. */
export function TwoStepPanel({ on, act }: { on: boolean; act: Act }) {
  const [setup, setSetup] = useState(false)
  const [asking, setAsking] = useState(false)

  return (
    <Panel
      spot="two-step"
      className={cn(
        "flex min-h-72 flex-col justify-between gap-5 overflow-hidden pb-0 transition-colors @2xl:flex-row @2xl:p-5 @2xl:pb-0",
        on
          ? "border-primary bg-primary text-primary-foreground"
          : "border-highlight bg-highlight text-highlight-foreground"
      )}
    >
      {setup && !on ? (
        <Setup
          onCancel={() => setSetup(false)}
          onDone={() => {
            setSetup(false)
            act(() => ({ twoStep: true }), {
              text: "Turned on two-step sign-in",
              kind: "safe",
            })
          }}
        />
      ) : (
        <>
          <div className="flex flex-1 flex-col justify-between gap-4 @2xl:pb-5">
            <div>
              <h4 className="font-medium">Two-step sign-in</h4>
              <p
                role="status"
                className="mt-1 headline text-8xl leading-[0.9] @2xl:text-9xl @2xl:leading-[0.9]"
              >
                {on ? "On" : "Off"}
              </p>
            </div>
            <div>
              <p className="max-w-80 font-medium">
                {on
                  ? "Nobody gets in without your phone. Lost it? Use a backup code."
                  : "Your password is all it takes to get in. Add a code from your phone."}
              </p>
              {on ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <CopyButton
                    text={BACKUP.join("\n")}
                    label="Copy the codes"
                    className="bg-primary-foreground text-(color:--primary) hover:bg-primary-foreground/90 active:bg-primary-foreground/80"
                  />
                  <Button
                    variant="ghost"
                    className="hover:bg-primary-hover hover:text-primary-foreground dark:hover:bg-primary-hover"
                    onClick={() => setAsking(true)}
                  >
                    Turn off
                  </Button>
                </div>
              ) : (
                <Button
                  className="mt-3 bg-highlight-foreground px-3.5 text-highlight hover:bg-highlight-foreground/90 active:bg-highlight-foreground/80"
                  onClick={() => setSetup(true)}
                >
                  Set it up
                </Button>
              )}
            </div>
          </div>
          <Phone>
            {on ? (
              <ul
                aria-label="Backup codes"
                className="my-auto grid gap-2 py-5 text-center font-mono text-base font-medium"
              >
                {BACKUP.map((code) => (
                  <li key={code} className="rounded-md bg-muted py-1.5">
                    {code}
                  </li>
                ))}
              </ul>
            ) : (
              <LockOpenIcon
                aria-hidden
                strokeWidth={1.5}
                className="m-auto size-28 py-3 text-primary @6xl:size-52"
              />
            )}
            <span className="mb-4 flex h-9 items-center justify-center gap-2 rounded-md bg-primary text-xs font-medium text-primary-foreground">
              {on ? (
                <LockIcon className="size-3.5" />
              ) : (
                <LockOpenIcon className="size-3.5" />
              )}
              {on ? "Password and phone" : "Password only"}
            </span>
          </Phone>
        </>
      )}
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Turn off two-step sign-in?</AlertDialogTitle>
            <AlertDialogDescription>
              Your password alone will open the shop again, and the backup codes
              stop working.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it on</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-background hover:bg-destructive/90 active:bg-destructive/80"
              onClick={() => {
                setAsking(false)
                act(() => ({ twoStep: false }), {
                  text: "Turned off two-step sign-in",
                  kind: "warn",
                })
              }}
            >
              Turn it off
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Panel>
  )
}
