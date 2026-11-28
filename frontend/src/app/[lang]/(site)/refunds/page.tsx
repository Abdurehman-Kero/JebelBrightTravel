import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const generateMetadata = () => legalMetadata("refunds");

// Placeholder until the owner provides the final text (see LegalPage).
export default function Page() {
  return <LegalPage kind="refunds" />;
}
