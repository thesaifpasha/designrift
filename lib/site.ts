/** The address our texts are written with. */
export const PUBLIC_URL = "https://designrift.vercel.app"

/** Where generated links point. Set NEXT_PUBLIC_SITE_URL to host a copy elsewhere. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? PUBLIC_URL
).replace(/\/+$/, "")

export const SITE_NAME = "designrift"

export const REPO = "thesaifpasha/designrift"

/** What share images measure everywhere. */
export const OG_SIZE = { width: 1200, height: 630 }

export const SITE_DESCRIPTION =
  "designrift turns one color into a full set of design tokens for apps, graphics, film and games. Light and dark, with readable text. Free and open source."
