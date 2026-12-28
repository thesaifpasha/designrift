import { registryItemSchema, registrySchema } from "shadcn/schema"
import { afterEach, describe, expect, it, vi } from "vitest"

import { GET as getInit } from "@/app/init/route"
import { GET as getRegistry } from "@/app/r/[file]/route"
import { PRESETS } from "@/lib/engine/presets"

let visitor = 0

/** Every call comes from a new address, so tests don't share a request budget. */
function request(path: string, ip = `10.0.1.${++visitor}`): Request {
  return new Request(`https://designrift.test${path}`, {
    headers: { "x-forwarded-for": ip },
  })
}

afterEach(() => vi.unstubAllGlobals())

describe("the shadcn registry", () => {
  it("serves items that shadcn's own schema accepts", async () => {
    const paths = [
      "/r/theme.json?color=0e7490&scales=1",
      "/r/stripe.json",
      "/r/switcher.json?themes=stripe,0e7490",
    ]
    for (const path of paths) {
      const response = await getRegistry(request(path))
      registryItemSchema.parse(await response.json())
    }
  })

  it("serves an index whose every theme exists", async () => {
    const index = registrySchema.parse(
      await (await getRegistry(request("/r/registry.json"))).json()
    )
    const themes = index.items.filter(({ type }) => type === "registry:theme")
    expect(themes).toHaveLength(PRESETS.length)
    for (const { name } of themes) {
      const response = await getRegistry(request(`/r/${name}.json`))
      expect(response.status).toBe(200)
    }
  })

  it("answers 404 for a theme that doesn't exist", async () => {
    expect((await getRegistry(request("/r/nope.json"))).status).toBe(404)
  })

  it.each(["", "stripe", "stripe,nope", "1,2,3,4,5,6,7,8,9"])(
    "refuses to build a switcher for %j",
    async (themes) => {
      const url = `/r/switcher.json?themes=${themes}`
      expect((await getRegistry(request(url))).status).toBe(400)
    }
  )
})

describe("the theme switcher", () => {
  const load = async (query: string) =>
    (await getRegistry(request(`/r/switcher.json?${query}`))).json()

  it("makes the first theme the project's own, so there is always a fallback", async () => {
    const { css } = await load("themes=claude,stripe")
    expect(css[":root"]).toMatchObject(css['[data-theme="claude"]'])
    expect(css[".dark"]).toMatchObject(
      css[
        '.dark[data-theme="claude"], .dark [data-theme="claude"], [data-theme="claude"] .dark'
      ]
    )
  })

  it("can give every theme the same corners", async () => {
    const { css } = await load("themes=ibm,spotify&radius=0.5")
    const corners = [
      ":root",
      '[data-theme="ibm"]',
      '[data-theme="spotify"]',
    ].map((selector) => css[selector]["--radius"])
    expect(corners).toEqual(["0.5rem", "0.5rem", "0.5rem"])
  })

  it("refuses parameters it would otherwise ignore", async () => {
    const { error } = await load("themes=claude,stripe&tint=full")
    expect(error).toContain("Allowed here: themes, radius.")
  })
})

describe("GET /init", () => {
  const upstream = {
    name: "radix-vega",
    type: "registry:base",
    dependencies: ["radix-ui"],
    cssVars: { theme: { "font-sans": "x" }, light: { primary: "old" } },
    css: { "@layer base": {}, "@layer utilities": { ".own": {} } },
  }

  it("keeps shadcn's setup and swaps in the colors", async () => {
    const fetched = vi.fn(async () => Response.json(upstream))
    vi.stubGlobal("fetch", fetched)
    const response = await getInit(request("/init?color=d4a017&base=radix"))
    const body = await response.json()
    const [url] = fetched.mock.calls[0] as unknown as [URL]
    expect(url.origin).toBe("https://ui.shadcn.com")
    expect(url.searchParams.get("base")).toBe("radix")
    expect(body.dependencies).toEqual(["radix-ui"])
    expect(body.cssVars.theme["font-sans"]).toBe("x")
    expect(body.cssVars.light.primary).toMatch(/^oklch/)
    expect(body.css).toHaveProperty("@layer base")
    expect(Object.keys(body.css["@layer utilities"])).toEqual(
      expect.arrayContaining([".own", "@media (hover: hover)"])
    )
  })

  it("never forwards values that don't look like shadcn options", async () => {
    const fetched = vi.fn()
    vi.stubGlobal("fetch", fetched)
    const response = await getInit(request("/init?color=d4a017&base=../admin"))
    expect(response.status).toBe(400)
    expect(fetched).not.toHaveBeenCalled()
  })

  it("reports when shadcn is down", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 500 }))
    const response = await getInit(request("/init?color=d4a017"))
    expect(response.status).toBe(502)
  })
})
