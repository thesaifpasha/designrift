"use client"

import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip"

/**
 * Names a control without a visible label. The first one waits for a resting
 * pointer; after that the neighbors answer at once, without moving.
 */
export function Hint({
  label,
  shortcut,
  children,
}: {
  label: string
  /** Shown next to the label. It doesn't bind the keys. */
  shortcut?: string
  children: React.ReactElement
}) {
  return (
    <Tooltip delay={500} shortcut={shortcut}>
      <TooltipTrigger render={children} />
      <TooltipContent
        // The same name it would work out from the styles of what is inside,
        // which makes the browser style the whole page while it loads.
        aria-label={shortcut && label}
        side="top"
        sideOffset={6}
        className="flex w-fit max-w-64 origin-(--transform-origin) items-center gap-2 rounded-sm bg-invert px-2 py-1 text-xs font-medium text-invert-foreground transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-100 data-instant:transition-none data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100"
      >
        {label}
        {shortcut && <TooltipShortcut className="font-normal opacity-70" />}
      </TooltipContent>
    </Tooltip>
  )
}
