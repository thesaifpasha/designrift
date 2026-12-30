/*
 * Reads photos, drawings and animations that somebody drops on the page. An SVG is only
 * ever shown as a picture, where it can't run code, load anything or restyle the
 * page. What is cleaned here is the copy that people take with them.
 */

const SVG = "http://www.w3.org/2000/svg"
const XLINK = "http://www.w3.org/1999/xlink"

/** Elements that draw something or belong to those that do. */
const DRAWS =
  /^(?:svg|g|defs|symbol|use|switch|view|a|title|desc|style|path|rect|circle|ellipse|line|polyline|polygon|text|tspan|textPath|image|linearGradient|radialGradient|stop|pattern|mask|clipPath|marker|filter|fe[A-Z]\w+|animate|animateMotion|animateTransform|mpath|set)$/

/** The drawing without scripts. Nothing if it isn't an SVG. */
export function readSvg(text: string): string | undefined {
  const file = new DOMParser().parseFromString(withNames(text), "image/svg+xml")
  const root = file.documentElement
  const isSvg = root.localName === "svg" && root.namespaceURI === SVG
  if (!isSvg || file.querySelector("parsererror")) return
  for (const element of root.querySelectorAll("*")) {
    if (element.namespaceURI !== SVG || !DRAWS.test(element.localName)) {
      element.remove()
    }
  }
  for (const element of [root, ...root.querySelectorAll("*")]) {
    for (const { name, value } of [...element.attributes]) {
      const plain = value.replace(/[\s\p{Cc}]/gu, "")
      if (/^on/i.test(name) || /(?:^|;)javascript:/i.test(plain)) {
        element.removeAttribute(name)
      }
    }
  }
  return new XMLSerializer().serializeToString(root)
}

/** An SVG cut out of a web page lacks the names that make it a file. */
function withNames(text: string) {
  return text.replace(/<svg(?=[\s>])[^>]*/, (root) => {
    const needsLinks = /\sxlink:/.test(text) && !/\sxmlns:xlink\s*=/.test(root)
    return (
      root.replace(
        /^<svg/,
        /\sxmlns\s*=/.test(root) ? "$&" : `$& xmlns="${SVG}"`
      ) + (needsLinks ? ` xmlns:xlink="${XLINK}"` : "")
    )
  })
}

/**
 * The same drawing with the values of its variables inside, because a picture
 * can't see the ones of the page around it.
 */
export function fillIn(svg: string, valueOf: (name: string) => string): string {
  const names = new Set(["--foreground"])
  for (const [, name] of svg.matchAll(/var\((--[\w-]+)/g)) names.add(name)
  const values = [...names]
    .map((name) => [name, valueOf(name)])
    .filter(([, value]) => value)
    .map((pair) => pair.join(":"))
  const style = ["color:var(--foreground)", ...values, ""].join(";")
  return svg.replace(
    /<(?:[\w.-]+:)?svg\b(?:"[^"]*"|'[^']*'|[^"'>])*>/,
    (root) =>
      /\sstyle\s*=/.test(root)
        ? root.replace(/\sstyle\s*=\s*["']/, `$&${style}`)
        : root.replace(/\/?>$/, ` style="${style}"$&`)
  )
}

/** The longest side of a photo, in pixels. More would only make the file heavy. */
const LONGEST = 1200

/** A photo as it is, and the same one printed in the colors of the theme. */
export async function readPhoto(file: Blob) {
  const photo = await createImageBitmap(file).catch(() => undefined)
  if (!photo) return
  const scale = Math.min(1, LONGEST / Math.max(photo.width, photo.height))
  const width = Math.round(photo.width * scale)
  const height = Math.round(photo.height * scale)
  const canvas = Object.assign(document.createElement("canvas"), {
    width,
    height,
  })
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "white"
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(photo, 0, 0, width, height)
  photo.close()
  return printPhoto(canvas.toDataURL("image/jpeg", 0.82), width, height)
}

/**
 * Three inks on top of each other: a dark one everywhere, the main color where the
 * photo is at least half bright, and a pale one for the highlights. They stay the
 * same in both modes, because a photo doesn't become its own negative at night.
 */
function printPhoto(photo: string, width: number, height: number) {
  const size = `width="${width}" height="${height}"`
  const open = `<svg xmlns="${SVG}" viewBox="0 0 ${width} ${height}">`
  const image = `<image ${size} href="${photo}"/>`
  // The table says how much of an ink goes on black, on gray and on white.
  const ink = (name: string, table: string, color: string) => {
    const channels = ["R", "G", "B"].map(
      (channel) => `<feFunc${channel} type="table" tableValues="${table}"/>`
    )
    return (
      `<filter id="${name}-tone" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${channels.join("")}</feComponentTransfer></filter>` +
      `<mask id="${name}"><g filter="url(#${name}-tone)"><use href="#photo-plate"/></g></mask>` +
      `<rect ${size} mask="url(#${name})" style="fill:${color}"/>`
    )
  }
  return {
    original: `${open}${image}</svg>`,
    themed:
      `${open}<defs><g id="photo-plate">${image}</g></defs>` +
      `<rect ${size} style="fill:color-mix(in oklab,var(--primary),black 82%)"/>` +
      ink("photo-middle", "0 1 1", "var(--primary)") +
      ink(
        "photo-light",
        "0 0 1",
        "color-mix(in oklab,var(--highlight),white 82%)"
      ) +
      "</svg>",
  }
}

const EMPTY_PICTURE = "data:image/gif;base64,R0lGODlhAQABAAAAACw="

interface LottieFile {
  layers: { ty: number }[]
  assets?: { p?: unknown }[]
  fonts?: { list?: { fPath?: string }[] }
}

/** An animation that plays without the internet. Nothing if it isn't one. */
export function readLottie(text: string): LottieFile | undefined {
  let file
  try {
    file = JSON.parse(text)
  } catch {
    return
  }
  const { layers, w, h, fr, ip = 0, op, assets, fonts } = file ?? {}
  const plays =
    [w, h, fr, op - ip].every((value) => value > 0) &&
    Array.isArray(layers) &&
    layers.length > 0 &&
    layers.every((layer) => typeof layer?.ty === "number")
  if (!plays) return
  // The player would fetch pictures and fonts from wherever the file says.
  return {
    ...file,
    assets: list(assets).map((asset) =>
      asset?.p === undefined
        ? asset
        : {
            ...asset,
            u: "",
            e: 1,
            p: /^data:image\//.test(asset.p) ? asset.p : EMPTY_PICTURE,
          }
    ),
    ...(fonts && {
      fonts: {
        list: list(fonts.list).map((font) => ({ ...font, fPath: "" })),
      },
    }),
  }
}

const list = (value: unknown) => (Array.isArray(value) ? value : [])
