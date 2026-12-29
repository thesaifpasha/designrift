import { LegalPage, legalMetadata } from "@/components/docs/legal-page"

export const metadata = legalMetadata("terms")

export default function Page() {
  return <LegalPage name="terms" />
}
