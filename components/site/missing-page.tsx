"use client"

import dynamic from "next/dynamic"

/**
 * Next.js sends everything the 404 page needs along with every other page. This
 * way it is only this reference.
 */
export const MissingPage = dynamic(() =>
  import("./missing-page-content").then((page) => page.MissingPageContent)
)
