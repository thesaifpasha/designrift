import { describe, expect, it } from "vitest"

import { lottieColors, matchColors, recolorLottie, recolorSvg } from "./recolor"

describe("matchColors", () => {
  it("gives the strongest hue the brand color and the next one the second", () => {
    const matches = matchColors(["#e11d48", "#e11d48", "#2563eb"])
    expect(matches.get("#e11d48")).toBe("var(--primary)")
    expect(matches.get("#2563eb")).toBe("var(--chart-2)")
  })

  it("mixes tints with the page and shadows with the text", () => {
    const matches = matchColors(["#e11d48", "#fecdd3", "#7f1129"])
    expect(matches.get("#fecdd3")).toMatch(
      /--primary\) \d+%, var\(--background/
    )
    expect(matches.get("#7f1129")).toMatch(
      /--primary\) \d+%, var\(--foreground/
    )
  })

  it("turns white into the page and black into its text", () => {
    const matches = matchColors(["#fff", "#000", "#888888"])
    expect(matches.get("#fff")).toBe("var(--background)")
    expect(matches.get("#000")).toBe("var(--foreground)")
    expect(matches.get("#888888")).toMatch(/--foreground\) \d+%/)
  })
})

describe("matchColors with a theme of one color", () => {
  it("keeps dark and light colors apart, whichever is the main one", () => {
    const [gold, navy] = ["#ffc53d", "#0b1f4b"]
    const onNavy = matchColors([gold, gold, navy])
    expect(onNavy.get(gold)).toBe("var(--primary)")
    expect(onNavy.get(navy)).toMatch(/--chart-2\) \d+%, var\(--foreground/)
    const onGold = matchColors([gold, ...Array(9).fill("#1c3fae")])
    expect(onGold.get(gold)).toMatch(/--chart-2\) \d+%, var\(--background/)
  })
})

describe("recolorSvg", () => {
  it("replaces colors in attributes, styles and names, and nothing else", () => {
    const svg = recolorSvg(
      `<svg viewBox="0 0 9 9"><defs><linearGradient id="abc123"><stop stop-color="#e11d48"/></linearGradient></defs><path fill="url(#abc123)" style="stroke: rgb(225, 29, 72)"/><use href="#fade12"/><path fill="navy"/><path fill="rgba(225, 29, 72, 0.5)"/><path fill="none"/></svg>`
    )
    expect(svg).toContain(`stop-color="var(--primary)"`)
    expect(svg).toContain("stroke: var(--primary)")
    expect(svg).toContain(`id="abc123"`)
    expect(svg).toContain(`fill="url(#abc123)"`)
    expect(svg).toContain(`href="#fade12"`)
    expect(svg).toContain(`fill="none"`)
    // Navy is much darker than the red, and stays that way.
    expect(svg).toMatch(
      /fill="color-mix\(in oklab, var\(--chart-2\) \d+%, var\(--foreground\)\)"/
    )
    expect(svg).toContain(
      `fill="color-mix(in oklab, var(--primary) 50%, transparent)"`
    )
  })

  it("reads style sheets, with classes on gradients as well", () => {
    const svg = recolorSvg(
      `<svg><style><![CDATA[.a{fill:#E11D48;stroke-dasharray:4 2}.b{stop-color:oklab(0.63 0.2 0.1)}.gone{display:none}]]></style><path class="a"/></svg>`
    )
    expect(svg).toMatch(/\.a\{fill:(?:var|color-mix)\(/)
    expect(svg).toContain("stroke-dasharray:4 2")
    expect(svg).toMatch(/\.b\{stop-color:(?:var|color-mix)\(/)
    expect(svg).toContain(".gone{display:none}")
  })

  it("leaves masks and shadows alone, because they work with lightness", () => {
    const svg = recolorSvg(
      `<svg fill="none"><mask id="m" fill="white"><path fill="#fff"/></mask><mask id="n"><path/></mask><filter id="f"><feFlood flood-color="#000"/></filter><path mask="url(#m)" fill="#fff"/></svg>`
    )
    expect(svg).toContain(
      `<mask id="m" fill="white"><path fill="#fff"/></mask>`
    )
    expect(svg).toContain(`<mask id="n" fill="#000">`)
    expect(svg).toContain(`flood-color="#000"`)
    expect(svg).toContain(`<path mask="url(#m)" fill="var(--background)"/>`)
  })

  it("never touches what people read", () => {
    const text = "Item #123 color: red"
    const svg = recolorSvg(
      `<svg><title>${text}</title><text>${text}</text></svg>`
    )
    expect(svg).toContain(`<title>${text}</title><text>${text}</text>`)
  })

  it("lets shapes without a color follow the text", () => {
    expect(recolorSvg(`<svg viewBox="0 0 9 9"><path d="M0 0"/></svg>`)).toBe(
      `<svg fill="var(--foreground)" viewBox="0 0 9 9"><path d="M0 0"/></svg>`
    )
    expect(recolorSvg(`<svg fill="none"><path/></svg>`)).toContain(
      `<svg fill="none">`
    )
  })
})

describe("lottieColors", () => {
  it("knows gradients, texts and solid layers", () => {
    const file = {
      layers: [
        { ty: 1, sc: "#ff0033" },
        { ty: 5, t: { d: { k: [{ s: { fc: [0, 0, 1] } }] } } },
        {
          shapes: [
            {
              ty: "gf",
              g: { p: 2, k: { a: 0, k: [0, 1, 1, 1, 1, 0.502, 0, 0] } },
            },
          ],
        },
      ],
    }
    expect(lottieColors(file)).toEqual([
      "#ff0033",
      "rgb(0,0,255)",
      "rgb(255,255,255)",
      "rgb(128,0,0)",
    ])
  })

  it("rounds like the player, and knows old files that count to 255", () => {
    const fill = (k: number[]) => lottieColors([{ ty: "fl", c: { k } }])
    // 0.8431372549 * 255 is a hair below 215, but not in 32 bits.
    expect(fill([0.8431372549, 0.1490196078, 0.2392156863, 1])).toEqual([
      "rgb(215,38,61)",
    ])
    expect(fill([215, 38, 61, 255])).toEqual(["rgb(215,38,61)"])
  })

  it("finds fills and strokes at any depth", () => {
    const file = {
      layers: [
        {
          shapes: [
            {
              ty: "gr",
              it: [
                { ty: "fl", c: { a: 0, k: [1, 0, 0.2, 1] } },
                { ty: "st", c: { a: 0, k: [0, 0, 0, 1] } },
              ],
            },
          ],
        },
      ],
    }
    expect(lottieColors(file)).toEqual(["rgb(255,0,51)", "rgb(0,0,0)"])
    expect(recolorLottie(file, ".parcel")).toContain(
      `.parcel [fill="rgb(255,0,51)"] { fill: var(--primary); }`
    )
  })
})
