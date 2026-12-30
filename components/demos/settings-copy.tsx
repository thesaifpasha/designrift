"use client"

import { CheckIcon, CopyIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"

/** Copies a text and says so. Browsers may refuse, and then it says that. */
export function CopyButton({
  text,
  label,
  name,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick" | "children"> & {
  text: string
  label: string
  /** What screen readers hear instead of the label. */
  name?: string
}) {
  const [state, setState] = useState<"idle" | "done" | "refused">("idle")

  useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState("idle"), 1600)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <Button
      {...props}
      aria-label={state === "idle" ? name : undefined}
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setState("done"),
          () => setState("refused")
        )
      }
    >
      {state === "done" ? (
        <CheckIcon data-icon="inline-start" />
      ) : (
        <CopyIcon data-icon="inline-start" />
      )}
      <span aria-live="polite">
        {state === "idle" ? label : state === "done" ? "Copied" : "Not allowed"}
      </span>
    </Button>
  )
}
