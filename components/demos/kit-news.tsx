"use client"

import {
  CircleAlertIcon,
  CircleCheckIcon,
  InboxIcon,
  InfoIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"
import { useEffect, useState } from "react"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { money } from "./format"
import { Slab, Thumb } from "./kit-parts"

const ALERTS = [
  {
    title: "Price saved",
    text: "Customers see it now.",
    icon: CircleCheckIcon,
    className:
      "border-success/40 bg-success/10 text-success-foreground dark:bg-success/30",
  },
  {
    title: "Stock runs low",
    text: "8 stoneware mugs left.",
    icon: TriangleAlertIcon,
    className:
      "border-warning/50 bg-warning/15 text-warning-foreground dark:bg-warning/30",
  },
  {
    title: "Courier at 3 PM",
    text: "Pack 6 more orders.",
    icon: InfoIcon,
    className: "border-info/40 bg-info/10 text-info-foreground dark:bg-info/30",
  },
  {
    title: "Payment failed",
    text: "Ask for another card.",
    icon: CircleAlertIcon,
    className: "border-destructive/40 bg-destructive/5 text-destructive",
  },
]

/** Four loose alerts. Close them and they can come back. */
export function AlertsTile() {
  const [closed, setClosed] = useState<string[]>([])
  return (
    <section aria-label="Alerts" className="grid gap-2">
      {ALERTS.filter(({ title }) => !closed.includes(title)).map(
        ({ title, text, icon: Icon, className }) => (
          <Alert key={title} role="note" className={cn("pr-10!", className)}>
            <Icon />
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription className="text-foreground">
              {text}
            </AlertDescription>
            <AlertAction className="top-2 right-2">
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`Close: ${title}`}
                onClick={() => setClosed([...closed, title])}
                className="hover:bg-foreground/10 hover:text-current dark:hover:bg-foreground/10"
              >
                <XIcon />
              </Button>
            </AlertAction>
          </Alert>
        )
      )}
      {closed.length > 0 && (
        <Button variant="secondary" onClick={() => setClosed([])}>
          Bring back {closed.length}
        </Button>
      )}
    </section>
  )
}

const NEWS = data.orders.slice(0, 3)

/** Clear the pile, then look for more: loading, full and empty in one tile. */
export function InboxTile() {
  const [left, setLeft] = useState(NEWS.length)
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => {
      setLoading(false)
      setLeft(NEWS.length)
    }, 1400)
    return () => clearTimeout(timer)
  }, [loading])

  return (
    <Slab className="flex flex-col gap-3">
      <div className="relative h-40">
        {loading ? (
          <div
            aria-label="Loading"
            role="status"
            className="absolute inset-x-0 top-0 grid h-32 content-center gap-3 rounded-lg border p-4"
          >
            <span className="flex items-center gap-3">
              <Skeleton className="size-10" />
              <span className="grid flex-1 gap-2">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </span>
            </span>
            <Skeleton className="h-8" />
          </div>
        ) : left === 0 ? (
          <Empty className="h-full gap-0 border p-3">
            <EmptyHeader className="gap-1">
              <EmptyMedia variant="icon" className="mb-1">
                <InboxIcon />
              </EmptyMedia>
              <EmptyTitle className="text-base">All done</EmptyTitle>
              <EmptyDescription>New orders land here.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          NEWS.map(({ id, customer, product, total }, index) => {
            const depth = index - (NEWS.length - left)
            return (
              <div
                key={id}
                inert={depth !== 0}
                className={cn(
                  "absolute inset-x-0 top-0 flex h-32 flex-col justify-between rounded-lg border bg-background p-3 text-foreground transition-[transform,opacity] duration-250 ease-out motion-reduce:transition-none",
                  depth < 0 && "opacity-0"
                )}
                style={{
                  zIndex: NEWS.length - index,
                  transform:
                    depth < 0
                      ? "translateX(3rem) rotate(4deg)"
                      : `translateY(${depth * 0.9}rem) scale(${1 - depth * 0.06})`,
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Thumb name={product} />
                  <div className="min-w-0 leading-tight">
                    <p className="truncate font-medium">{customer}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {product}
                    </p>
                  </div>
                </div>
                <div className="flex items-end justify-between">
                  <p className="headline text-3xl leading-none tabular-nums">
                    {money(total)}
                  </p>
                  <Button size="sm" onClick={() => setLeft(left - 1)}>
                    Got it
                  </Button>
                </div>
              </div>
            )
          })
        )}
      </div>
      <Button
        variant="outline"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        <RefreshCwIcon
          data-icon="inline-start"
          className={cn(loading && "motion-safe:animate-spin")}
        />
        Check for orders
      </Button>
    </Slab>
  )
}
