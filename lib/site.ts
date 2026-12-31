/** The address our texts are written with. */
export const PUBLIC_URL = "https://www.designrift.dev"

/** Base URL for generated links and install commands. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? PUBLIC_URL
).replace(/\/+$/, "")

export const SITE_NAME = "designrift"

export const REPO = "thesaifpasha/designrift"

/** What share images measure everywhere. */
export const OG_SIZE = { width: 1200, height: 630 }

export const SITE_DESCRIPTION =
  "Turn one color into a full set of design tokens for apps, graphics, film and games. Light and dark, readable text, made for AI agents."
