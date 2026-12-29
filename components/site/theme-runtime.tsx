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

/**
 * An address of the editor can hold a theme. Its colors come right behind the
 * page, so the page waits for them unseen instead of flashing other ones. The
 * controls wait longer, until the editor has read the address and shows the
 * values of that theme. Should anything fail, both appear after a while.
 */
const awaitLinkedTheme = `if(location.pathname=="/editor"&&location.search){var d=document.documentElement.dataset;d.awaiting=d.unread="";setTimeout(function(){delete d.awaiting},2500);setTimeout(function(){delete d.unread},30000)}`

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
          __html: `${showMode};${restore};${awaitLinkedTheme}`,
        }}
      />
    </>
  )
}
