"use client"

import { useId } from "react"

import { ProductArt } from "@/components/graphics/products"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { BannerArt, bannerLine } from "./agent-banner"
import type { Change, Cue, WorkOf } from "./agent-runs"
import { DRAFTS, ITEMS, salePrice, SUBSCRIBERS } from "./agent-sale"
import { APPEAR, Stage } from "./agent-stage"
import { count, money } from "./format"

/** The email as it lands in an inbox. The subject is yours to change. */
export function SaleEmail({
  sale,
  seen,
  cursors,
  onEdit,
}: {
  sale: WorkOf<"sale">
  seen: Set<string>
  cursors: Cue[]
  onEdit: (change: Change) => void
}) {
  const id = useId()
  const mail = sale.mailed ?? sale
  const draft = mail.skipped.includes("banner") ? "old" : mail.draft
  const globe = salePrice(ITEMS[0], mail)
  const brass = salePrice(ITEMS[1], mail)

  return (
    <section
      aria-label="Email preview"
      className="h-full overflow-hidden rounded-xl border border-primary-7 bg-background text-foreground"
    >
      <Stage cursors={cursors} className="flex flex-col">
        <div className="grid gap-2 p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <p>
              To{" "}
              <b className="font-semibold">{count(SUBSCRIBERS)} subscribers</b>
            </p>
            <span
              className={cn(
                "rounded-md px-2 py-1 text-xs font-semibold",
                sale.done
                  ? "bg-success text-success-foreground"
                  : "bg-secondary text-secondary-foreground"
              )}
            >
              {sale.done ? "Sent" : "Draft"}
            </span>
          </div>
          <div data-part="subject" className="flex items-center gap-3">
            <label htmlFor={id}>Subject</label>
            <Input
              id={id}
              value={seen.has("subject") ? mail.subject : ""}
              placeholder="Not written yet"
              readOnly={sale.done || !seen.has("subject")}
              maxLength={60}
              onChange={(event) => onEdit({ subject: event.target.value })}
              className="font-semibold"
            />
          </div>
        </div>
        <div
          data-part="mail-banner"
          className={cn(
            "relative isolate mx-4 min-h-64 flex-1 overflow-hidden rounded-xl transition-colors",
            seen.has("mail-banner") ? DRAFTS[draft].field : "bg-muted"
          )}
        >
          {seen.has("mail-banner") && (
            <>
              <span className="absolute inset-y-0 right-0 -z-10 w-3/5">
                <BannerArt draft={draft} />
              </span>
              <p
                className={cn(
                  "absolute bottom-4 left-4 max-w-[60%] headline wrap-break-word",
                  bannerLine(draft, mail.headline).length > 12
                    ? "text-5xl leading-[0.85]"
                    : "text-6xl leading-[0.85]",
                  APPEAR
                )}
              >
                {bannerLine(draft, mail.headline)}
              </p>
            </>
          )}
        </div>
        <div
          data-part="mail-text"
          className="grid min-h-56 content-start gap-4 p-4 text-sm leading-relaxed"
        >
          {seen.has("mail-text") ? (
            <div className={cn("grid gap-4", APPEAR)}>
              <p key={String(mail.brief)} className={cn("text-pretty", APPEAR)}>
                {mail.brief
                  ? `Every lamp is ${mail.discount}% off until October 22. The paper globe is ${money(globe)} instead of $74.`
                  : `The evenings are getting long, so every lamp is ${mail.discount}% off until October 22. The paper globe is ${money(globe)} instead of $74, and the brass reading lamp is ${money(brass)} instead of $128. Order by noon and we pack it the same day. If it doesn't suit your room, send it back.`}
              </p>
              <ul className="grid grid-cols-2 gap-3">
                {ITEMS.slice(0, 2).map((item) => (
                  <li
                    key={item.id}
                    className={cn(
                      "flex h-24 items-center gap-2 overflow-hidden rounded-xl pr-3",
                      item.ground,
                      item.id === "globe"
                        ? "text-secondary-foreground"
                        : "text-primary-12"
                    )}
                  >
                    <ProductArt
                      name={item.name}
                      className="h-full min-w-0 flex-1"
                    />
                    <span className="headline text-3xl leading-none tabular-nums">
                      {money(salePrice(item, mail))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            [90, 100, 60].map((width) => (
              <span
                key={width}
                className="h-3 rounded-sm bg-muted"
                style={{ width: `${width}%` }}
              />
            ))
          )}
        </div>
      </Stage>
    </section>
  )
}
