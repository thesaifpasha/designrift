"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"

/** Light and dark mode. The colors themselves come from ThemeRuntime. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  )
}
