import { publicGet } from "@/lib/api"
import { markdown } from "@/lib/markdown"
import { story } from "./content"

export const GET = publicGet([], async () => markdown("/about", story))
