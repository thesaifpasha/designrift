"use client"

import { UploadIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { CopyButton } from "@/components/copy-button"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { fillIn, readLottie, readPhoto, readSvg } from "@/lib/artwork"
import { createSharedState } from "@/lib/shared-state"
import { useColors } from "@/lib/use-colors"
import { cn } from "@/lib/utils"

import { Lottie } from "./lottie"
import { TRUCK } from "./truck"

type Artwork =
  | { kind: "svg"; name: string; original: string; themed?: string }
  | { kind: "lottie"; name: string; file: object; themed?: string }

async function readArtwork(file: File): Promise<Artwork | undefined> {
  const { name, type } = file
  if (type.startsWith("image/") && !type.includes("svg")) {
    const photo = await readPhoto(file)
    return photo && { kind: "svg", name, ...photo }
  }
  const text = await file.text()
  if (text.trimStart().startsWith("{")) {
    const file = readLottie(text)
    return file && { kind: "lottie", name, file }
  }
  const original = readSvg(text)
  return original ? { kind: "svg", name, original } : undefined
}

const useArtwork = createSharedState<Artwork>({
  kind: "svg",
  name: "truck.svg",
  original: TRUCK,
})

/**
 * Somebody else's drawing, as a picture. It can't see the variables of the page,
 * so it gets their values, and new ones with every change of the theme.
 */
function Picture({
  svg,
  name,
  className,
}: {
  svg: string
  name: string
  className?: string
}) {
  const ref = useRef<HTMLImageElement>(null)
  const colors = useColors(ref)
  useEffect(() => {
    const image = ref.current!
    const style = getComputedStyle(image)
    const filled = fillIn(svg, (token) => style.getPropertyValue(token).trim())
    image.src = URL.createObjectURL(
      new Blob([filled], { type: "image/svg+xml" })
    )
    return () => URL.revokeObjectURL(image.src)
  }, [svg, colors])
  return (
    // An optimizer has nothing to do here: the file never leaves the browser.
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} alt={name} className={className} />
  )
}

/** Drop a photo, an SVG or a Lottie file, see it in the theme, take it with you. */
export function Yours({ className }: { className?: string }) {
  const picker = useRef<HTMLInputElement>(null)
  // Shared, so both halves of a comparison show the same file.
  const [artwork, setArtwork] = useArtwork()
  const [view, setView] = useState("themed")
  const [over, setOver] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (artwork.themed !== undefined) return
    let gone = false
    void import("@/lib/recolor").then(({ recolorSvg, recolorLottie }) => {
      if (gone) return
      setArtwork({
        ...artwork,
        themed:
          artwork.kind === "svg"
            ? recolorSvg(artwork.original)
            : recolorLottie(artwork.file, ".my-animation"),
      })
    })
    return () => {
      gone = true
    }
  }, [artwork, setArtwork])

  const open = async (file: File | undefined) => {
    if (!file) return
    const next = await readArtwork(file)
    setFailed(!next)
    if (next) setArtwork(next)
  }

  const themed = view === "themed"
  return (
    <div
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        void open(event.dataTransfer.files[0])
      }}
      className={cn(
        "flex size-full flex-col bg-card text-sm text-card-foreground",
        className
      )}
    >
      <div
        className={cn(
          "relative min-h-0 flex-1 transition-colors",
          over ? "bg-accent" : "bg-muted"
        )}
      >
        {artwork.kind === "svg" ? (
          <Picture
            svg={(themed && artwork.themed) || artwork.original}
            name={artwork.name}
            className="absolute inset-4 size-[calc(100%-2rem)] object-contain"
          />
        ) : (
          <Lottie
            file={artwork.file}
            poster={0}
            original={!themed}
            className="absolute inset-4"
          />
        )}
        {over && (
          <p className="absolute inset-0 grid place-items-center bg-accent font-medium text-accent-foreground">
            Drop it here
          </p>
        )}
      </div>
      <div className="grid gap-3 border-t p-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <h3 className="font-semibold">Now yours</h3>
          <ToggleGroup
            aria-label="Colors"
            size="sm"
            deselectable={false}
            value={[view]}
            onValueChange={([value]) => setView(value)}
            className="gap-0.5"
          >
            <ToggleGroupItem value="original" className="h-6 px-2 text-xs">
              Before
            </ToggleGroupItem>
            <ToggleGroupItem value="themed" className="h-6 px-2 text-xs">
              After
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <p
          role="status"
          className={cn(
            "text-xs leading-snug",
            failed ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {failed
            ? "This isn\u2019t a photo, an SVG or a Lottie file. Try another one."
            : artwork.themed === ""
              ? "The colors of this animation change while it plays, so CSS can\u2019t replace them."
              : "Drop a photo, an SVG or a Lottie file. It gets the colors of this theme."}
        </p>
        <div className="flex flex-wrap gap-2 *:grow">
          <Button
            size="sm"
            className="hover:bg-primary-hover active:bg-primary-active"
            onClick={() => picker.current?.click()}
          >
            <UploadIcon data-icon="inline-start" />
            Choose file
          </Button>
          <CopyButton
            size="sm"
            variant="outline"
            value={artwork.themed ?? ""}
            disabled={!artwork.themed}
          >
            {artwork.kind === "svg" ? "Copy SVG" : "Copy CSS"}
          </CopyButton>
          <input
            ref={picker}
            type="file"
            accept="image/*,.svg,.json,application/json"
            hidden
            onChange={(event) => {
              void open(event.target.files?.[0])
              event.target.value = ""
            }}
          />
        </div>
      </div>
    </div>
  )
}
