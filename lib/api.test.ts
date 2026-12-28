import { describe, expect, it } from "vitest"

import { GET as getTheme } from "@/app/api/theme/route"
import { GET as getCss } from "@/app/api/theme.css/route"
import { GET as getPresets } from "@/app/api/presets/route"

import { takeRequest } from "./api"
import { PRESETS } from "./engine/presets"

let visitor = 0

/** Every call comes from a new address, so tests don't share a request budget. */
function request(path: string, ip = `10.0.0.${++visitor}`): Request {
  return new Request(`https://designrift.test${path}`, {
    headers: { "x-forwarded-for": ip },
  })
}

describe("GET /api/theme", () => {
  it("answers with both modes and commands an agent can run", async () => {
    const response = await getTheme(
      request("/api/theme?color=d4a017&tint=full")
    )
    const body = await response.json()
    expect(response.status).toBe(200)
    expect(body.contrast.passesAA).toBe(true)
    expect(Object.keys(body.light)).toEqual(Object.keys(body.dark))
    expect(body.install).toMatch(
      /^npx shadcn@latest add --yes "https:\/\/\S+\/r\/theme\.json\?color=d4a017&tint=full"$/
    )
    // Left out, the shadcn CLI would quietly pick another base.
    expect(body.create).toContain("&template=next&base=ui-sdk")
    expect(body.scales).toBeUndefined()
  })

  it("lets the CDN keep good answers and nothing else", async () => {
    const good = await getTheme(request("/api/theme?color=d4a017"))
    const bad = await getTheme(request("/api/theme?color=nope"))
    expect(good.headers.get("cache-control")).toContain("s-maxage")
    expect(bad.status).toBe(400)
    expect(bad.headers.get("cache-control")).toBe("no-store")
  })

  it("rejects unknown parameters by name", async () => {
    const response = await getTheme(request("/api/theme?colr=d4a017"))
    expect(response.status).toBe(400)
    expect((await response.json()).error).toContain('"colr"')
  })
})

describe("GET /api/theme.css", () => {
  it("serves a stylesheet", async () => {
    const response = await getCss(request("/api/theme.css?preset=stripe"))
    expect(response.headers.get("content-type")).toContain("text/css")
    expect(await response.text()).toContain(":root {")
  })
})

describe("GET /api/presets", () => {
  it("lists the whole library by default", async () => {
    const body = await (await getPresets(request("/api/presets"))).json()
    expect(body.count).toBe(PRESETS.length)
  })

  it("tells the agent what to do when nothing matches", async () => {
    const body = await (await getPresets(request("/api/presets?q=zzzz"))).json()
    expect(body).toMatchObject({ count: 0, hint: expect.any(String) })
  })
})

describe("abuse limits", () => {
  it("allows 60 requests a minute per client, then says when to return", () => {
    const now = 1_000_000
    for (let i = 0; i < 60; i++) expect(takeRequest("a", now + i)).toBe(0)
    expect(takeRequest("a", now + 1_000)).toBe(59)
    expect(takeRequest("b", now + 1_000)).toBe(0)
    expect(takeRequest("a", now + 60_000)).toBe(0)
  })

  it("answers 429 with Retry-After once the budget is spent", async () => {
    const ip = "192.0.2.1"
    for (let i = 0; i < 60; i++) await getPresets(request("/api/presets", ip))
    const response = await getPresets(request("/api/presets", ip))
    expect(response.status).toBe(429)
    expect(Number(response.headers.get("retry-after"))).toBeGreaterThan(0)
  })
})
