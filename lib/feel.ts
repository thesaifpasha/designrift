/*
 * How things in the editor and in small controls move. Movement uses scale, translate and clip-path,
 * which keep running while a new theme repaints the page. With reduced motion
 * only colors and opacity change.
 */

/** Anything small that is picked with a click: gives under the pointer. */
export const pressable = "press motion-reduce:[--press:1]"

/** An icon that leans into the press of the button around it. */
export const leaning =
  "transition-[rotate] duration-160 ease-out motion-reduce:transition-none"

/**
 * The frame around a chosen option, drawn on `after` so it never moves its
 * neighbors. It grows in, and leaves a little faster than it came.
 */
export const chosenFrame =
  "relative after:pointer-events-none after:absolute after:border-2 after:border-primary after:opacity-0 after:scale-90 after:transition-[scale,opacity] after:duration-150 after:ease-out motion-reduce:after:scale-100 group-focus-visible:after:transition-none group-data-checked:after:scale-100 group-data-checked:after:opacity-100 group-data-checked:after:duration-200"

/** Slides between tabs or segments. Arrow keys move it at once. */
export const sliding =
  "pointer-events-none absolute inset-0 transition-[clip-path] duration-250 ease-out not-data-visible:hidden data-[activation-direction=none]:transition-none group-has-focus-visible/slide:transition-none motion-reduce:transition-none"

/** A popover that grows out of what opened it and can turn around midway. */
export const growing =
  "animate-none! transition-[scale,opacity] duration-200 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100"

/** The body of a disclosure. The page below moves along with it. */
export const unfolding =
  "h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0 data-ending-style:duration-150 motion-reduce:transition-[opacity]"

/** Thumbs of the color picker grow a little while they are held. */
export const heldThumb =
  "*:transition-[scale,box-shadow] *:duration-150 *:ease-out data-dragging:*:scale-120 motion-reduce:data-dragging:*:scale-100"
