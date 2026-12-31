import { publicGet } from "@/lib/api"
import { markdown } from "@/lib/markdown"
import { directory } from "./content"

export const GET = publicGet([], async () => markdown("/themes", directory))
