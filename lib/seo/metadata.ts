import type { Metadata } from "next"

import { OG_SIZE, SITE_NAME } from "@/lib/site"

const HOME_IMAGE = {
  url: "/opengraph-image.jpg",
  alt: "The coloring engine for everything you make. A shooter on the moon, an anime girl, an oil painting and a shop dashboard, all in the same colors.",
}

/** What search engines, link previews and agents learn about a page. */
export function pageMetadata({
  title,
  description,
  path,
  image = HOME_IMAGE,
  markdown,
}: {
  /** What people would type to find it. The name of the site is added behind it. */
  title: string
  description: string
  /** Without the domain and without parameters, such as "/docs/tokens". */
  path: string
  image?: { url: string; alt: string }
  /** The address of the same page as Markdown. */
  markdown?: string
}): Metadata {
  const images = [{ ...image, ...OG_SIZE }]
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
      ...(markdown && { types: { "text/markdown": markdown } }),
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: path,
      title,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      creator: "@thesaifpasha",
      title,
      description,
      images,
    },
  }
}
