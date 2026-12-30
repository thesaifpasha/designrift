/** The address our texts are written with. */
export const PUBLIC_URL = "https://designrift.vercel.app"

/** Where generated links point. Set NEXT_PUBLIC_SITE_URL to host a copy elsewhere. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? PUBLIC_URL
).replace(/\/+$/, "")

export const REPO = "thesaifpasha/designrift"

/** What share images measure everywhere. */
export const OG_SIZE = { width: 1200, height: 630 }

/** What a link to a page shows elsewhere. Pages with their own image pass its address. */
export const openGraph = (image?: string) => ({
  type: "website" as const,
  siteName: "designrift",
  ...(image && { images: [{ url: image, ...OG_SIZE }] }),
})

export const SITE_DESCRIPTION =
  "One color in, a whole world out. designrift grows one color into design tokens for apps, graphics, film and games, in light and dark. Free, open source and made for coding agents."
