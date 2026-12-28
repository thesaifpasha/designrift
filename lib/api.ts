import { createCommand, installCommand } from "./commands"
import { SITE_URL } from "./site"
import { COLOR_FORMATS, type ColorFormat } from "./engine/format"
import { SPEC_PARAMS, parseSpec, specToParams } from "./engine/spec"
import type { ThemeSpec } from "./engine/spec"

const WINDOW_MS = 60_000
const MAX_REQUESTS = 60
/** Bounds the table so that rotating addresses can't fill the memory. */
const MAX_CLIENTS = 10_000

const clients = new Map<string, { count: number; resetAt: number }>()

const COMMON_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "X-Content-Type-Options": "nosniff",
}

export interface ThemeRequest {
  spec: ThemeSpec
  /** Shortest query for this theme, ready to append to any DesignRift URL. */
  query: string
  /** Registry and file name, such as "stripe" or "designrift-d4a017". */
  name: string
  preset?: string
  format: ColorFormat
  scales: boolean
}

/**
 * Wraps a GET handler with the abuse limits: a request budget per client, and
 * a hard error for unknown parameters so nobody can dodge the CDN cache by
 * adding junk to the URL.
 *
 * Themes are pure functions of the URL, so the CDN answers repeats without
 * running any of this. The budget lives in each server instance; the firewall
 * rule in the README enforces it across all of them.
 */
export function publicGet(
  allowed: string[] | ((pathname: string) => string[]),
  handler: (request: Request, params: URLSearchParams) => Promise<Response>
) {
  return async (request: Request): Promise<Response> => {
    const retryAfter = takeRequest(clientKey(request), Date.now())
    if (retryAfter > 0) {
      return fail(
        429,
        [`More than ${MAX_REQUESTS} requests a minute. Try again shortly.`],
        { "Retry-After": String(retryAfter) }
      )
    }

    const { pathname, searchParams } = new URL(request.url)
    const allowedParams =
      typeof allowed === "function" ? allowed(pathname) : allowed
    const unknown = [...new Set(searchParams.keys())].filter(
      (name) => !allowedParams.includes(name)
    )
    if (unknown.length > 0) {
      const names = unknown.slice(0, 5).map((name) => `"${name.slice(0, 40)}"`)
      return fail(400, [
        `Unknown parameter ${names.join(", ")}. Allowed here: ${allowedParams.join(", ") || "none"}.`,
      ])
    }
    return handler(request, searchParams)
  }
}

export const THEME_PARAMS = [...SPEC_PARAMS, "format", "scales"]

/** Reads the parameters every theme URL shares, or answers with what to fix. */
export function readTheme(params: URLSearchParams): ThemeRequest | Response {
  const result = parseSpec(params)
  const format = (params.get("format") || "oklch") as ColorFormat
  const issues = [...(result.issues ?? [])]
  if (!COLOR_FORMATS.includes(format)) {
    issues.push(`"format" must be one of ${COLOR_FORMATS.join(", ")}.`)
  }
  if (!result.spec || issues.length > 0) return fail(400, issues)

  const { spec, preset } = result
  const scales = ["1", "true"].includes(params.get("scales") ?? "")
  return {
    spec,
    preset,
    format,
    scales,
    query: specToParams(spec).toString(),
    name: preset ?? `designrift-${spec.color.slice(1)}`,
  }
}

export function ok(body: unknown): Response {
  return Response.json(body, { headers: cacheable() })
}

/** Browsers keep a response for an hour, the CDN until the next deployment. */
export function cacheable(): Record<string, string> {
  return {
    ...COMMON_HEADERS,
    "Cache-Control": "public, max-age=3600, s-maxage=31536000",
  }
}

export function fail(
  status: number,
  issues: string[],
  headers: Record<string, string> = {}
): Response {
  return Response.json(
    { error: issues.join(" "), docs: `${SITE_URL}/llms.txt` },
    {
      status,
      headers: { ...COMMON_HEADERS, "Cache-Control": "no-store", ...headers },
    }
  )
}

/** Counts a request. Returns 0 when allowed, otherwise the seconds to wait. */
export function takeRequest(client: string, now: number): number {
  const entry = clients.get(client)
  if (entry && entry.resetAt > now) {
    entry.count += 1
    if (entry.count <= MAX_REQUESTS) return 0
    return Math.ceil((entry.resetAt - now) / 1000)
  }

  // Re-inserting keeps the map ordered by window start, oldest first.
  clients.delete(client)
  if (clients.size >= MAX_CLIENTS) {
    const [oldest] = clients.keys()
    clients.delete(oldest)
  }
  clients.set(client, { count: 1, resetAt: now + WINDOW_MS })
  return 0
}

/** Vercel overwrites x-forwarded-for, so visitors can't choose their own key. */
function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  return forwarded?.split(",")[0].trim() || "local"
}

/** Commands and links that belong to one theme. */
export function themeLinks(query: string) {
  return {
    install: installCommand(query),
    create: createCommand(query),
    css: `${SITE_URL}/api/theme.css?${query}`,
    editor: `${SITE_URL}/editor?${query}`,
  }
}
