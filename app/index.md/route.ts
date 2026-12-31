import { publicGet } from "@/lib/api"
import { markdown } from "@/lib/markdown"
import { overview } from "./content"

export const GET = publicGet([], async () => markdown("/", overview))
