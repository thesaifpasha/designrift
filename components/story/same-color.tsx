/**
 * One gray on two grounds, after Josef Albers. It is mixed on the frame, so both
 * halves inherit the very same color, whatever their own mode is.
 */
export function SameColor() {
  return (
    <figure>
      <div
        style={
          {
            "--same":
              "color-mix(in oklab, var(--background), var(--foreground))",
          } as React.CSSProperties
        }
        className="grid grid-cols-2 overflow-hidden rounded-2xl border"
      >
        {(["light", "dark"] as const).map((mode) => (
          <div
            key={mode}
            data-mode={mode}
            className="grid h-52 place-items-center bg-background sm:h-72"
          >
            <span className="size-20 bg-(--same) sm:size-28" />
          </div>
        ))}
      </div>
      <figcaption className="mt-4 text-sm text-pretty text-muted-foreground">
        Both squares have exactly the same color. Most people see a lighter one
        on the dark side.
      </figcaption>
    </figure>
  )
}
