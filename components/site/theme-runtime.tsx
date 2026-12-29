import { toRuntimeCss } from "@/lib/engine/format"
import { createTheme } from "@/lib/engine/theme"
import {
  DEFAULT_THEME,
  MODE_STORAGE_KEY,
  PREFERS_DARK,
  THEME_STORAGE_KEY,
  THEME_STYLE_ID,
} from "@/lib/site-theme"

const css = toRuntimeCss(createTheme(DEFAULT_THEME))

/* All of these run before the first paint, so nothing flashes. */

const showMode = `try{var m=localStorage.getItem("${MODE_STORAGE_KEY}")}catch{}if(m=="dark"||m!="light"&&matchMedia("${PREFERS_DARK}").matches)document.documentElement.classList.add("dark")`

const restore = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t)document.getElementById("${THEME_STYLE_ID}").textContent=JSON.parse(t).css}catch{}`

/** The site's colors and mode. One <style> element, which applyTheme() swaps. */
export function ThemeRuntime() {
  return (
    <>
      <style
        id={THEME_STYLE_ID}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: css }}
      />
      <script
        dangerouslySetInnerHTML={{
          __html: `${showMode};${restore}`,
        }}
      />
    </>
  )
}
