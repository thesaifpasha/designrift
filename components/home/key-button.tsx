"use client"

import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"

/** The main button of the homepage. Its rim catches the light around the pointer. */
export function KeyButton({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      onPointerMove={({ currentTarget, clientX, clientY }) => {
        const { left, top } = currentTarget.getBoundingClientRect()
        currentTarget.style.setProperty("--light-x", `${clientX - left}px`)
        currentTarget.style.setProperty("--light-y", `${clientY - top}px`)
      }}
      className="keycap inline-flex h-13 items-center gap-2.5 px-7 text-base font-semibold whitespace-nowrap outline-none select-none"
    >
      {children}
      <ArrowRightIcon aria-hidden className="size-5" strokeWidth={2.25} />
    </Link>
  )
}
