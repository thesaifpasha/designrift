"use client"

import { CheckIcon, CopyIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Copies `value` and confirms it in place. Pass children for a labelled button. */
export function CopyButton({
  value,
  children,
  className,
  ...props
}: { value: string; children?: React.ReactNode } & Omit<
  React.ComponentProps<typeof Button>,
  "value" | "children"
>) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <Button
      type="button"
      variant="ghost"
      size={children ? "default" : "icon-sm"}
      aria-label={children ? undefined : "Copy"}
      className={cn("shrink-0", className)}
      {...props}
      onClick={async () => {
        await navigator.clipboard.writeText(value)
        setCopied(true)
      }}
    >
      <span
        aria-hidden
        data-icon={children ? "inline-start" : undefined}
        className="grid *:[grid-area:1/1]"
      >
        <CopyIcon className={cn(swap, copied && gone)} />
        <CheckIcon className={cn(swap, !copied && gone)} />
      </span>
      {children}
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </Button>
  )
}

/** Both icons share one place. The blur hides that they overlap for a moment. */
const swap =
  "transition-[scale,opacity,filter] duration-150 ease-out motion-reduce:scale-100"
const gone = "scale-90 opacity-0 blur-[2px]"
