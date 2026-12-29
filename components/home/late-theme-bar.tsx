"use client"

import dynamic from "next/dynamic"
import { useState } from "react"

import { useOnScroll } from "@/lib/use-on-scroll"

const ThemeBar = dynamic(() => import("./theme-bar").then((m) => m.ThemeBar))

/** Nobody can see the bar before they scroll, so it loads when they start to. */
export function LateThemeBar(props: React.ComponentProps<typeof ThemeBar>) {
  const scrolled = useOnScroll(hasScrolled)
  const [wanted, setWanted] = useState(false)
  if (scrolled && !wanted) setWanted(true)
  return wanted && <ThemeBar {...props} />
}

const hasScrolled = () => window.scrollY > 0
