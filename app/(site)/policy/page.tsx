import type { Metadata } from "next"

import { LegalPage } from "@/components/docs/legal-page"

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "No accounts, no analytics, no cookies. What stays in your browser and what our server sees.",
  alternates: { canonical: "/policy" },
}

export default function Page() {
  return <LegalPage title="Privacy" file="content/privacy.md" />
}
