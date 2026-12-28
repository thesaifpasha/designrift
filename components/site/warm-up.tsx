"use client"

import { useEffect } from "react"

import { warmUp } from "@/lib/theme-store"

/** Fetches the color math once the page has settled, so the first click is instant. */
export function WarmUp() {
  useEffect(() => {
    const timer = setTimeout(warmUp, 1500)
    return () => clearTimeout(timer)
  }, [])
  return null
}
