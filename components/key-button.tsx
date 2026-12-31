"use client"

import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"

import { cn } from "@/lib/utils"

/** The rim of the key catches the light around the pointer. */
function catchLight({
  currentTarget,
  clientX,
  clientY,
}: React.PointerEvent<HTMLElement>) {
  const { left, top } = currentTarget.getBoundingClientRect()
  currentTarget.style.setProperty("--light-x", `${clientX - left}px`)
  currentTarget.style.setProperty("--light-y", `${clientY - top}px`)
}

const key =
  "keycap inline-flex shrink-0 items-center font-semibold whitespace-nowrap outline-none select-none"

/** The main button of the homepage. */
export function KeyLink({
  href,
  children,
  className,
}: {
  href: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      onPointerMove={catchLight}
      className={cn(key, "h-13 gap-2.5 px-7 text-base", className)}
    >
      {children}
      <ArrowRightIcon aria-hidden className="size-5" strokeWidth={2.25} />
    </Link>
  )
}

/** The same key for a bar: flatter, and as high as fits. */
export function KeyButton({
  className,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      onPointerMove={catchLight}
      {...props}
      className={cn(
        key,
        "h-9 gap-2 px-3.5 text-sm [--key-travel:4px] lg:h-11 lg:px-5 lg:text-[0.9375rem] lg:[--key-travel:5px]",
        className
      )}
    />
  )
}
