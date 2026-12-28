import type { Metadata } from "next"

import { LegalPage } from "@/components/docs/legal-page"

export const metadata: Metadata = {
  title: "Terms",
  description: "What you may do with DesignRift and what we don't promise.",
  alternates: { canonical: "/terms" },
}

export default function Page() {
  return <LegalPage title="Terms of use" file="content/terms.md" />
}
