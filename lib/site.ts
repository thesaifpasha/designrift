/** The address our texts are written with. */
export const PUBLIC_URL = "https://designrift.vercel.app"

/** Where generated links point. Set NEXT_PUBLIC_SITE_URL to host a copy elsewhere. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? PUBLIC_URL
).replace(/\/+$/, "")

export const REPO = "thesaifpasha/designrift"

export const SITE_DESCRIPTION =
  "One color in, a complete light and dark shadcn/ui theme out. Free, open source, and made for coding agents: no account, no SDK, just a URL."
