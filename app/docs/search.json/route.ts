import { createFromSource } from "fumadocs-core/search/server"

import { source } from "@/lib/source"

/** All texts, prepared for the search, which runs in the browser. */
export const { staticGET: GET } = createFromSource(source)
