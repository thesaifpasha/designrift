import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeRuntime } from "@/components/site/theme-runtime"
import { ThemeMarkShapes } from "@/components/theme-mark"
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site"
import { cn } from "@/lib/utils"

const fontSans = Geist({ subsets: ["latin"], variable: "--font-sans" })

/** Only for bits of code, so it comes last. Until then the system's own stands in. */
const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  preload: false,
  // The first one is in globals.css. The others are as wide as Geist Mono anyway.
  fallback: ["Geist Mono Stand-in", "Menlo", "monospace"],
  adjustFontFallback: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "designrift: a coloring engine for apps, graphics, film and games",
    template: "%s | designrift",
  },
  description: SITE_DESCRIPTION,
  applicationName: "designrift",
  manifest: "/favicon/site.webmanifest",
  icons: {
    icon: "/favicon/icon-192.png",
    apple: "/favicon/apple-touch-icon.png",
  },
  openGraph: { type: "website", siteName: "designrift", url: "/" },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = { colorScheme: "light dark" }

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(fontSans.variable, fontMono.variable, "antialiased")}
    >
      <head>
        <link
          rel="preload"
          href="/fonts/clash-grotesk.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
        {/*
          Makes UI SDK add its styles without a <style> element. A late one lays
          out the whole page again.
        */}
        <meta property="csp-nonce" />
        <ThemeRuntime />
      </head>
      <body>
        <ThemeMarkShapes />
        {children}
      </body>
    </html>
  )
}
