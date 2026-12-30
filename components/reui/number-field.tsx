"use client"

import type { ReactNode } from "react"
import { createContext, useContext, useId } from "react"
import * as NumberFieldPrimitive from "@ui-sdk/react/number-input"
import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

import { cn } from "cn"
import { Label } from "@/components/ui/label"
import { MinusIcon, PlusIcon } from "lucide-react"

const NumberFieldContext = createContext<{
  fieldId: string
  size: "sm" | "default" | "lg"
} | null>(null)

const numberFieldGroupVariants = cva(
  "relative flex w-full justify-between border border-input data-disabled:pointer-events-none data-disabled:opacity-50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive focus-within:has-aria-invalid:border-destructive focus-within:has-aria-invalid:ring-destructive/20 dark:focus-within:has-aria-invalid:ring-destructive/40 rounded-md bg-transparent dark:bg-input/30 transition-colors focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-3",
  {
    variants: {
      size: {
        sm: "h-7 text-sm",
        default: "h-8 text-sm",
        lg: "h-9 text-sm",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

const numberFieldButtonVariants = cva(
  "relative flex shrink-0 cursor-pointer items-center justify-center transition-colors pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 hover:bg-accent",
  {
    variants: {
      // Ladders restored from the pre-rename source. Rhea was added after they
      // were written, so its rungs are new: rhea tracks nova here because the
      // shadcn Input is h-8 px-2.5 in both sheets, where luma is h-9 px-3.
      size: {
        sm: ["px-2", "[&_svg:not([class*='size-'])]:size-3.5"],
        default:
          ["px-2.5", "[&_svg:not([class*='size-'])]:size-4"],
        lg: ["px-3", "[&_svg:not([class*='size-'])]:size-4"],
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

const numberFieldInputVariants = cva(
  "w-full min-w-0 flex-1 bg-transparent text-center tabular-nums outline-none",
  {
    variants: {
      size: {
        sm: "px-2 py-0.5",
        default: "px-2.5 py-1",
        lg: "px-2.5 py-1.5",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

type NumberInputProps = React.ComponentProps<
  typeof NumberFieldPrimitive.NumberInput
>

function NumberField({
  id,
  className,
  size = "default",
  allowWheelScrub,
  onValueCommitted,
  ...props
}: NumberInputProps &
  VariantProps<typeof numberFieldGroupVariants> & {
    /** Lets the mouse wheel step the value while the input has focus. */
    allowWheelScrub?: boolean
    /** Runs once typing, a step or a scrub that changed the value ends. */
    onValueCommitted?: NumberInputProps["onValueCommit"]
  }) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const sizeValue = size ?? "default"

  // The id names the input (NumberFieldInput reads it), not the root, so a
  // label's htmlFor reaches the text field.
  return (
    <NumberFieldContext.Provider value={{ fieldId, size: sizeValue }}>
      <NumberFieldPrimitive.NumberInput
        className={cn("flex w-full flex-col items-start gap-2", className)}
        data-size={sizeValue}
        render={<div data-slot="number-field" />}
        wheel={allowWheelScrub}
        onValueCommit={onValueCommitted}
        {...props}
      />
    </NumberFieldContext.Provider>
  )
}

function NumberFieldGroup({
  className,
  size: sizeProp,
  ...props
}: React.ComponentProps<typeof NumberFieldPrimitive.NumberInputGroup> &
  Partial<VariantProps<typeof numberFieldGroupVariants>>) {
  const context = useContext(NumberFieldContext)
  if (!context) {
    throw new Error(
      "NumberFieldGroup must be used within a NumberField component."
    )
  }
  const size = sizeProp ?? context.size

  return (
    <NumberFieldPrimitive.NumberInputGroup
      className={cn(numberFieldGroupVariants({ size }), className)}
      render={<div data-slot="number-field-group" />}
      {...props}
    />
  )
}

function NumberFieldDecrement({
  className,
  size: sizeProp,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof NumberFieldPrimitive.NumberInputDecrement>,
  "children"
> &
  Partial<VariantProps<typeof numberFieldButtonVariants>> & {
    children?: React.ReactNode
  }) {
  const context = useContext(NumberFieldContext)
  if (!context) {
    throw new Error(
      "NumberFieldDecrement must be used within a NumberField component."
    )
  }
  const size = sizeProp ?? context.size

  return (
    <NumberFieldPrimitive.NumberInputDecrement
      aria-label="Decrease"
      className={cn(
        numberFieldButtonVariants({ size }),
        "rounded-s-md border-e-0",
        className
      )}
      render={<button data-slot="number-field-decrement" />}
      {...props}
    >
      {children ?? (
        <MinusIcon
        />
      )}
    </NumberFieldPrimitive.NumberInputDecrement>
  )
}

function NumberFieldIncrement({
  className,
  size: sizeProp,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof NumberFieldPrimitive.NumberInputIncrement>,
  "children"
> &
  Partial<VariantProps<typeof numberFieldButtonVariants>> & {
    children?: ReactNode
  }) {
  const context = useContext(NumberFieldContext)
  if (!context) {
    throw new Error(
      "NumberFieldIncrement must be used within a NumberField component."
    )
  }
  const size = sizeProp ?? context.size

  return (
    <NumberFieldPrimitive.NumberInputIncrement
      aria-label="Increase"
      className={cn(
        numberFieldButtonVariants({ size }),
        "rounded-e-md border-s-0",
        className
      )}
      render={<button data-slot="number-field-increment" />}
      {...props}
    >
      {children ?? (
        <PlusIcon
        />
      )}
    </NumberFieldPrimitive.NumberInputIncrement>
  )
}

function NumberFieldInput({
  className,
  size: sizeProp,
  ...props
}: Omit<
  React.ComponentProps<typeof NumberFieldPrimitive.NumberInputControl>,
  "size"
> &
  Partial<VariantProps<typeof numberFieldInputVariants>>) {
  const context = useContext(NumberFieldContext)
  if (!context) {
    throw new Error(
      "NumberFieldInput must be used within a NumberField component."
    )
  }
  const size = sizeProp ?? context.size

  return (
    <NumberFieldPrimitive.NumberInputControl
      aria-roledescription="Number field"
      className={cn(numberFieldInputVariants({ size }), className)}
      render={<input data-slot="number-field-input" id={context.fieldId} />}
      {...props}
    />
  )
}

function NumberFieldScrubArea({
  className,
  label,
  direction,
  pixelSensitivity,
  ...props
}: React.ComponentProps<typeof NumberFieldPrimitive.NumberInputScrubArea> & {
  label: string
  /** Which way to drag: right and up increase. */
  direction?: "horizontal" | "vertical"
  /** How far the pointer moves for one step, in CSS pixels. */
  pixelSensitivity?: number
}) {
  const context = useContext(NumberFieldContext)
  if (!context) {
    throw new Error(
      "NumberFieldScrubArea must be used within a NumberField component for accessibility."
    )
  }

  return (
    <NumberFieldPrimitive.NumberInputScrubArea
      className={cn("flex cursor-ew-resize", className)}
      orientation={direction}
      pixelsPerStep={pixelSensitivity}
      render={<span data-slot="number-field-scrub-area" />}
      {...props}
    >
      <Label className="cursor-ew-resize" htmlFor={context.fieldId}>
        {label}
      </Label>
      <NumberFieldPrimitive.NumberInputScrubAreaCursor className="drop-shadow-[0_1px_1px_#0008] filter">
        <CursorGrowIcon />
      </NumberFieldPrimitive.NumberInputScrubAreaCursor>
    </NumberFieldPrimitive.NumberInputScrubArea>
  )
}

function CursorGrowIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      fill="black"
      height="14"
      stroke="white"
      viewBox="0 0 24 14"
      width="26"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M19.5 5.5L6.49737 5.51844V2L1 6.9999L6.5 12L6.49737 8.5L19.5 8.5V12L25 6.9999L19.5 2V5.5Z" />
    </svg>
  )
}

export {
  NumberField,
  NumberFieldScrubArea,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldGroup,
  NumberFieldInput,
}