import { cacheLife } from "next/cache"
import { publicGet } from "@/lib/api"
import { generateLlmsFull } from "@/scripts/generate-llms"
import { agentText } from "@/lib/markdown"

async function fullText() {
  "use cache"
  cacheLife("max")
  return generateLlmsFull()
}

export const GET = publicGet([], async () => agentText(await fullText()))
