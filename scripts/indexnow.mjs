// Tells Bing, Yandex and the other IndexNow engines which pages changed in a deploy.
// .github/workflows/indexnow.yml runs it once a production deploy is live.
//
//     node scripts/indexnow.mjs <last sitemap> <where to save this one>
//
// It sends every page of the live sitemap that is new, or whose lastmod moved since
// the last sitemap. Without one, or with INDEXNOW_ALL=true, it sends every page.
// The key is public by design: the engines look for it at /<key>.txt on the site.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"

import { PUBLIC_URL } from "../lib/site.ts"

const KEY = "cd2b8fc193687e5a68cd6b585907d06f"

const [lastPath, savePath] = process.argv.slice(2)
if (!savePath) throw new Error("Say where to save the sitemap")

/** Each page with its lastmod. Pictures have a <image:loc>, which never counts. */
const pagesOf = (xml) =>
  new Map(
    [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => [
      block.match(/<loc>([^<]+)<\/loc>/)[1],
      block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
    ])
  )

const response = await fetch(`${PUBLIC_URL}/sitemap.xml`)
if (!response.ok) throw new Error(`The sitemap answered ${response.status}`)
const xml = await response.text()

const isFirst = process.env.INDEXNOW_ALL === "true" || !existsSync(lastPath)
const last = isFirst ? new Map() : pagesOf(readFileSync(lastPath, "utf8"))
const changed = [...pagesOf(xml)]
  .filter(([url, updated]) => !last.has(url) || last.get(url) !== updated)
  .map(([url]) => url)

console.log([`${changed.length} pages to send`, ...changed].join("\n  "))

if (changed.length > 0) {
  const sent = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(PUBLIC_URL).host,
      key: KEY,
      keyLocation: `${PUBLIC_URL}/${KEY}.txt`,
      urlList: changed,
    }),
  })
  console.log(`IndexNow answered ${sent.status}`)
  // Failing here keeps the sitemap from being saved, so the next run tries again.
  if (!sent.ok) throw new Error(await sent.text())
}

mkdirSync(dirname(savePath), { recursive: true })
writeFileSync(savePath, xml)
