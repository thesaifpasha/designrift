import { LOGO_SHAPES } from "@/components/logo"

const IDS = {
  square: "mark-square",
  halfCircle: "mark-half-circle",
  halfDot: "mark-half-dot",
}

/** Defines the shapes that every ThemeMark on the page draws. Goes in the layout. */
export function ThemeMarkShapes() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute">
      <defs>
        <path id={IDS.square} d={LOGO_SHAPES.triangles.join("")} />
        <path id={IDS.halfCircle} d={LOGO_SHAPES.halfCircle} />
        <path id={IDS.halfDot} d={LOGO_SHAPES.halfDot} />
      </defs>
    </svg>
  )
}

/** The logo, painted in the colors of a theme. This is how the site shows one. */
export function ThemeMark({
  colors: [main, second, third],
  className,
}: {
  /** For the two triangles, the half circle and the half dot. */
  colors: [main: string, second: string, third: string]
  className?: string
}) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden className={className}>
      <use href={`#${IDS.square}`} style={{ fill: main }} />
      <use href={`#${IDS.halfCircle}`} style={{ fill: second }} />
      <use href={`#${IDS.halfDot}`} style={{ fill: third }} />
    </svg>
  )
}
