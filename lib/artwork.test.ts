import { describe, expect, it } from "vitest"

import { fillIn, readLottie } from "./artwork"

const animation = {
  w: 9,
  h: 9,
  fr: 30,
  op: 60,
  layers: [{ ty: 4, shapes: [] }],
}

describe("readLottie", () => {
  it("cuts off everything that would load something", () => {
    const file = readLottie(
      JSON.stringify({
        ...animation,
        assets: [
          { id: "far", u: "https://elsewhere.example/", p: "a.png", e: 0 },
          { id: "near", u: "", p: "data:image/png;base64,AAAA", e: 1 },
          { id: "group", layers: [] },
        ],
        fonts: {
          list: [
            {
              fName: "A",
              fFamily: "A",
              origin: 1,
              fPath: "https://elsewhere.example/a.css",
            },
          ],
        },
      })
    )
    expect(JSON.stringify(file)).not.toContain("elsewhere")
    expect(file!.assets![1].p).toBe("data:image/png;base64,AAAA")
    expect(file!.assets![2]).toEqual({ id: "group", layers: [] })
  })

  it("refuses whatever couldn't play", () => {
    const refused = [
      "",
      "{",
      "{}",
      JSON.stringify({ ...animation, layers: [] }),
      JSON.stringify({ ...animation, layers: [null] }),
      JSON.stringify({ ...animation, op: 0 }),
      JSON.stringify({ ...animation, w: undefined }),
    ]
    expect(refused.map(readLottie)).toEqual(refused.map(() => undefined))
    expect(readLottie(JSON.stringify(animation))).toMatchObject(animation)
  })
})

describe("fillIn", () => {
  const valueOf = (name: string) =>
    ({ "--primary": "#e11d48", "--foreground": "#111111" })[name] ?? ""

  it("brings along the variables a drawing uses, and no others", () => {
    expect(fillIn(`<svg viewBox="0 0 9 9"><path/></svg>`, valueOf)).toBe(
      `<svg viewBox="0 0 9 9" style="color:var(--foreground);--foreground:#111111;"><path/></svg>`
    )
    expect(
      fillIn(
        `<svg style="width:9px"><path fill="var(--primary)"/></svg>`,
        valueOf
      )
    ).toBe(
      `<svg style="color:var(--foreground);--foreground:#111111;--primary:#e11d48;width:9px"><path fill="var(--primary)"/></svg>`
    )
  })

  it("leaves variables alone that only the drawing knows", () => {
    const svg = `<svg><style>:root{--mine:red}</style><path fill="var(--mine)"/></svg>`
    expect(fillIn(svg, valueOf)).not.toContain("--mine:;")
  })
})
