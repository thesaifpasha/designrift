import { LegalPage, legalMetadata } from "@/components/docs/legal-page"

export const metadata = legalMetadata("policy")

export default function Page() {
  return <LegalPage name="policy" />
}
