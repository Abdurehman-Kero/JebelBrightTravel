import type { ReactNode } from "react";
import { RecordWindow } from "@/components/ui/RecordWindow";
import { getDictionary } from "@/i18n/get";

// The window itself, so that it opens at once and the customer appears inside it when it has been read.
export default async function CustomerWindowLayout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  const [{ id }, { t }] = await Promise.all([params, getDictionary()]);
  return (
    <RecordWindow key={id} heading={t.nav.customers} closeLabel={t.office.customers.back}>
      {children}
    </RecordWindow>
  );
}
