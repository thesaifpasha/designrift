import { toRuntimeCss } from "@/lib/engine/format"
import { createTheme } from "@/lib/engine/theme"
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  THEME_STYLE_ID,
} from "@/lib/site-theme"

const css = toRuntimeCss(createTheme(DEFAULT_THEME))

/** Runs before the first paint, so a saved theme never flashes the default one. */
const restore = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t)document.getElementById("${THEME_STYLE_ID}").textContent=JSON.parse(t).css}catch{}`

/** The site's colors. One <style> element, which applyTheme() swaps. */
export function ThemeRuntime() {
  return (
    <>
      <style
        id={THEME_STYLE_ID}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: css }}
      />
      <script dangerouslySetInnerHTML={{ __html: restore }} />
    </>
  )
}
