/** The address our texts are written with. */
export const PUBLIC_URL = "https://designrift.vercel.app"

/** Where generated links point. Set NEXT_PUBLIC_SITE_URL to host a copy elsewhere. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? PUBLIC_URL
).replace(/\/+$/, "")

export const REPO = "thesaifpasha/designrift"

export const SITE_DESCRIPTION =
  "One color in, a whole world out. designrift grows one color into design tokens for apps, graphics, film and games, in light and dark. Free, open source and made for coding agents."
