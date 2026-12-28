import { LOGO_SHAPES } from "@/components/logo"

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
      {LOGO_SHAPES.triangles.map((path) => (
        <path key={path} d={path} style={{ fill: main }} />
      ))}
      <path d={LOGO_SHAPES.halfCircle} style={{ fill: second }} />
      <path d={LOGO_SHAPES.halfDot} style={{ fill: third }} />
    </svg>
  )
}
