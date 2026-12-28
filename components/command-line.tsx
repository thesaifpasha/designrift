import { CopyButton } from "@/components/copy-button"
import { cn } from "@/lib/utils"

/** One line to copy. Long ones scroll instead of wrapping. */
export function CommandLine({
  command,
  prompt = true,
  className,
}: {
  command: string
  /** Shows the "$" of a terminal. Turn it off for code. */
  prompt?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border bg-card py-1.5 pr-1.5 pl-4 font-mono text-sm text-card-foreground",
        className
      )}
    >
      {prompt && (
        <span aria-hidden className="text-muted-foreground select-none">
          $
        </span>
      )}
      <code className="no-scrollbar min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
        {command}
      </code>
      <CopyButton value={command} />
    </div>
  )
}
