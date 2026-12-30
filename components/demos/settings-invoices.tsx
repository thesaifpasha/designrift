"use client"

import { CheckIcon, DownloadIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"

import { exactMoney } from "./format"
import { SECONDARY } from "./parts"
import type { Shop } from "./settings-data"
import { Panel } from "./settings-parts"

const AMOUNT = 29
const INVOICES = [
  { id: "2026-10", month: "Oct", date: "October 1, 2026" },
  { id: "2026-09", month: "Sep", date: "September 1, 2026" },
  { id: "2026-08", month: "Aug", date: "August 1, 2026" },
  { id: "2026-07", month: "Jul", date: "July 1, 2026" },
]

/** A real file, small enough to read in any editor. */
function download({ id, date }: (typeof INVOICES)[number], shop: Shop) {
  const text = [
    `Invoice ${id}`,
    date,
    "",
    shop.name,
    shop.street,
    `${shop.city}, ${shop.state} ${shop.zip}`,
    "",
    `Shop plan, one month  ${exactMoney(AMOUNT)}`,
    "Paid by card",
  ].join("\r\n")
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }))
  const link = document.createElement("a")
  link.href = url
  link.download = `invoice-${id}.txt`
  link.click()
  URL.revokeObjectURL(url)
}

export function InvoicesPanel({ shop }: { shop: Shop }) {
  const [done, setDone] = useState<string[]>([])
  return (
    <Panel
      spot="invoices"
      className="flex flex-col gap-3 bg-secondary text-secondary-foreground"
    >
      <h4 className="font-semibold">Invoices</h4>
      <ul className="flex flex-1 flex-col gap-2">
        {INVOICES.map((invoice) => {
          const saved = done.includes(invoice.id)
          return (
            <li
              key={invoice.id}
              className="flex flex-1 items-center gap-3 rounded-lg bg-card p-2 pl-3 text-card-foreground"
            >
              <span className="w-14 headline text-3xl leading-none">
                {invoice.month}
              </span>
              <span className="mr-auto min-w-0">
                <span className="block font-medium tabular-nums">
                  {exactMoney(AMOUNT)}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {saved ? "Downloaded" : "Paid"}
                </span>
              </span>
              <Button
                size="icon"
                variant="secondary"
                className={SECONDARY}
                aria-label={
                  saved
                    ? `Download the invoice of ${invoice.date} again`
                    : `Download the invoice of ${invoice.date}`
                }
                onClick={() => {
                  download(invoice, shop)
                  if (!saved) setDone([...done, invoice.id])
                }}
              >
                {saved ? <CheckIcon /> : <DownloadIcon />}
              </Button>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
