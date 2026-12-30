"use client"

import Link from "next/link"
import { lazy } from "react"

import { WhenNear } from "@/components/home/when-near"

const Film = lazy(() => import("./film"))

/** Loads once somebody is about to see it. */
export function FilmDemo() {
  return (
    <figure className="overflow-hidden rounded-lg border bg-card text-card-foreground">
      <WhenNear className="aspect-video bg-muted">
        <Film />
      </WhenNear>
      <figcaption className="border-t p-4 text-sm leading-snug text-muted-foreground">
        Nine films, one after the other, all in the theme of this page. Pick
        another one and they play on in the new colors.{" "}
        <Link
          href="/editor#video"
          className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-current"
        >
          See them all
        </Link>
      </figcaption>
    </figure>
  )
}
