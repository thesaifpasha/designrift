import { publicGet } from "@/lib/api"
import { markdown } from "@/lib/markdown"
import { guide } from "./content"

export const GET = publicGet([], async () => markdown("/editor", guide))
