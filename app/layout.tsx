import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeRuntime } from "@/components/site/theme-runtime"
import { ThemeProvider } from "@/components/theme-provider"
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site"
import { cn } from "@/lib/utils"

const fontSans = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DesignRift: one color in, a whole shadcn theme out",
    template: "%s | DesignRift",
  },
  description: SITE_DESCRIPTION,
  applicationName: "DesignRift",
  manifest: "/favicon/site.webmanifest",
  icons: {
    icon: "/favicon/icon-192.png",
    apple: "/favicon/apple-touch-icon.png",
  },
  openGraph: { type: "website", siteName: "DesignRift", url: "/" },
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
        <ThemeRuntime />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
