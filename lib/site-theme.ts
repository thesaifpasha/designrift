import type { ThemeSpec } from "@/lib/engine/spec"

/** What first-time visitors see. The same as the preset "designrift". */
export const DEFAULT_THEME: ThemeSpec = {
  color: "#db0761",
  secondary: "#4fabf2",
  tint: "none",
  radius: 0,
}

/** specToParams(DEFAULT_THEME), spelled out so pages needn't load the engine for it. */
export const DEFAULT_QUERY = "color=db0761&tint=none&radius=0&secondary=4fabf2"

export const THEME_STYLE_ID = "designrift-theme"

export const THEME_STORAGE_KEY = "designrift-theme"

/** Holds "light" or "dark" once somebody chose. Until then the system decides. */
export const MODE_STORAGE_KEY = "theme"

export const PREFERS_DARK = "(prefers-color-scheme: dark)"
