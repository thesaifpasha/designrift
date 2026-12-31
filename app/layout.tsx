import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeRuntime } from "@/components/site/theme-runtime"
import { ThemeMarkShapes } from "@/components/theme-mark"
import { SITE_NAME, SITE_URL } from "@/lib/site"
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

/** The same on every page. Each page adds its own words, see lib/seo/metadata.ts. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  applicationName: SITE_NAME,
  authors: [{ name: "Saif Pasha", url: "https://www.saifpasha.com" }],
  creator: "Saif Pasha",
  manifest: "/favicon/site.webmanifest",
  icons: {
    icon: "/favicon/icon-192.png",
    apple: "/favicon/apple-touch-icon.png",
  },
  // Search engines may show as much as they like, large pictures included.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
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
        <link rel="describedby" href="/llms.txt" />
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
