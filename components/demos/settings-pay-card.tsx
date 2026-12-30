"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"

import { data } from "./data"
import { PRIMARY } from "./parts"
import type { Act, Card } from "./settings-live"
import { Panel, TextField } from "./settings-parts"

const digits = (text: string) => text.replace(/\D/g, "")
const grouped = (number: string) => number.replace(/(.{4})(?=.)/g, "$1 ")

function numberError(number: string) {
  if (number.length !== 16) return "A card number has 16 digits."
}

function dateError(expires: string) {
  const [month, year] = expires.split("/").map(Number)
  if (!/^\d{2}\/\d{2}$/.test(expires) || month < 1 || month > 12) {
    return "Month and year, like 08/28."
  }
  const [nowYear, nowMonth] = data.today.split("-").map(Number)
  if (2000 + year < nowYear || (2000 + year === nowYear && month < nowMonth)) {
    return "This card has expired."
  }
}

/** A flat bank card. While you type, it shows what you type. */
function DrawnCard({ card }: { card: Card }) {
  return (
    <div className="relative flex aspect-[1.7] w-full shrink-0 flex-col justify-between overflow-hidden rounded-xl bg-highlight p-4 text-highlight-foreground @md:max-w-64 @2xl:max-w-none">
      <svg
        viewBox="0 0 170 100"
        aria-hidden
        className="absolute inset-0 size-full"
      >
        <circle cx="150" cy="8" r="46" className="fill-highlight-hover" />
        <circle cx="150" cy="8" r="28" className="fill-highlight-active" />
      </svg>
      <svg viewBox="0 0 40 30" aria-hidden className="relative h-8 self-start">
        <rect width="40" height="30" rx="4" className="fill-current" />
        <path
          d="M0 10h13v10H0M40 10H27v10h13M13 0v30M27 0v30"
          fill="none"
          strokeWidth="1.5"
          className="stroke-highlight"
        />
      </svg>
      <div className="relative">
        <p className="text-lg font-semibold tracking-wider whitespace-nowrap tabular-nums @xs:text-xl">
          {grouped(card.number.padEnd(16, "•"))}
        </p>
        <p className="mt-1 flex justify-between gap-3 text-xs font-medium">
          <span className="truncate">{card.name || "Name on the card"}</span>
          <span className="tabular-nums">{card.expires || "MM/YY"}</span>
        </p>
      </div>
    </div>
  )
}

export function PayCardPanel({ card, act }: { card: Card; act: Act }) {
  const [form, setForm] = useState<Card | null>(null)
  const [tried, setTried] = useState(0)
  const errors = form && {
    number: numberError(form.number),
    name: form.name.trim() ? undefined : "Add the name on the card.",
    expires: dateError(form.expires),
  }

  return (
    <Panel
      spot="card"
      className="flex flex-col justify-between gap-3 @md:flex-row @md:items-end @2xl:flex-col @2xl:items-stretch"
    >
      <DrawnCard
        card={
          form ?? {
            ...card,
            number: card.number.slice(-4).padStart(16, "•"),
          }
        }
      />
      {form && errors ? (
        <form
          key={tried}
          noValidate
          className="grid flex-1 grid-cols-2 gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (errors.number || errors.name || errors.expires) {
              return setTried(tried + 1)
            }
            act(() => ({ card: form }), {
              text: `Changed the card to one ending in ${form.number.slice(-4)}`,
              kind: "change",
            })
            setForm(null)
            setTried(0)
          }}
        >
          <TextField
            label="Card number"
            value={grouped(form.number)}
            error={errors.number}
            defaultShown={tried > 0}
            inputMode="numeric"
            onValueChange={(text) =>
              setForm({ ...form, number: digits(text).slice(0, 16) })
            }
            className="col-span-2"
          />
          <TextField
            label="Name"
            value={form.name}
            error={errors.name}
            defaultShown={tried > 0}
            maxLength={24}
            onValueChange={(name) => setForm({ ...form, name })}
          />
          <TextField
            label="Expires"
            value={form.expires}
            error={errors.expires}
            defaultShown={tried > 0}
            placeholder="MM/YY"
            inputMode="numeric"
            onValueChange={(text) => {
              const typed = digits(text).slice(0, 4)
              setForm({
                ...form,
                expires:
                  typed.length > 2
                    ? `${typed.slice(0, 2)}/${typed.slice(2)}`
                    : typed,
              })
            }}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setForm(null)
              setTried(0)
            }}
          >
            Cancel
          </Button>
          <Button type="submit" className={PRIMARY}>
            Use this card
          </Button>
        </form>
      ) : (
        <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
          <p className="min-w-0">
            <span className="block font-semibold">Payment card</span>
            <span className="block truncate text-muted-foreground">
              Ends in {card.number.slice(-4)}
            </span>
          </p>
          <Button
            variant="outline"
            onClick={() =>
              setForm({ number: "", name: card.name, expires: "" })
            }
          >
            Replace
          </Button>
        </div>
      )}
    </Panel>
  )
}
