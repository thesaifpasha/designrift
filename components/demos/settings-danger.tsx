"use client"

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
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"

import type { Shop } from "./settings-data"
import type { Act, Live } from "./settings-live"
import { Panel } from "./settings-parts"

/** Thirty days from today. */
const LAST_DAY = "November 14"

/** Asks for the name of the shop before it lets go of everything. */
function DeleteDialog({
  name,
  open,
  onOpenChange,
  onDelete,
}: {
  name: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onDelete: () => void
}) {
  const id = useId()
  const [typed, setTyped] = useState("")
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setTyped("")
        onOpenChange(next)
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Orders, products and customers go with it on {LAST_DAY}. You can
            change your mind until then.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Field className="gap-1.5">
          <FieldLabel htmlFor={id}>Type {name} to confirm</FieldLabel>
          <Input
            id={id}
            value={typed}
            autoComplete="off"
            onChange={(event) => setTyped(event.target.value)}
          />
        </Field>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep the shop</AlertDialogCancel>
          <AlertDialogAction
            disabled={typed.trim() !== name}
            className="bg-destructive text-background hover:bg-destructive/90 active:bg-destructive/80"
            onClick={onDelete}
          >
            Delete it
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function DangerPanel({
  shop,
  live,
  act,
}: {
  shop: Shop
  live: Live
  act: Act
}) {
  const id = useId()
  const [asking, setAsking] = useState(false)
  const name = shop.name.trim() || "this shop"

  if (live.leaving) {
    return (
      <Panel
        spot="danger"
        className="flex flex-wrap items-end justify-between gap-4 border-destructive bg-destructive text-background"
      >
        <div>
          <p className="font-medium">{name} closes for good on</p>
          <p className="mt-1 headline text-5xl leading-none @2xl:text-7xl">
            {LAST_DAY}
          </p>
        </div>
        <Button
          className="bg-background text-foreground hover:bg-background/90 active:bg-background/80"
          onClick={() =>
            act(() => ({ leaving: false }), {
              text: "Kept the shop",
              kind: "safe",
            })
          }
        >
          Keep the shop
        </Button>
      </Panel>
    )
  }

  return (
    <Panel
      spot="danger"
      className="grid gap-0 p-0 @2xl:grid-cols-2 @6xl:grid-cols-1"
    >
      <div className="flex items-start gap-4 p-4">
        <div className="mr-auto">
          <label htmlFor={id} className="font-semibold">
            Pause the shop
          </label>
          <p className="mt-0.5 text-muted-foreground">
            Customers can look, but not order.
          </p>
        </div>
        <Switch
          id={id}
          checked={live.paused}
          onCheckedChange={(paused) =>
            act(() => ({ paused }), {
              text: paused ? "Paused the shop" : "Opened the shop again",
              kind: "change",
            })
          }
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-destructive p-4 @2xl:border-t-0 @2xl:border-l @6xl:border-t @6xl:border-l-0">
        <div className="mr-auto">
          <h4 className="font-semibold text-destructive">Delete the shop</h4>
          <p className="mt-0.5 text-muted-foreground">
            Its orders and customers go with it.
          </p>
        </div>
        <Button
          className="bg-destructive text-background hover:bg-destructive/90 active:bg-destructive/80"
          onClick={() => setAsking(true)}
        >
          Delete shop
        </Button>
      </div>
      <DeleteDialog
        name={name}
        open={asking}
        onOpenChange={setAsking}
        onDelete={() => {
          setAsking(false)
          act(() => ({ leaving: true }), {
            text: "Asked to delete the shop",
            kind: "warn",
          })
        }}
      />
    </Panel>
  )
}
