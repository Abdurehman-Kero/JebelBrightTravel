import type { ReactNode } from "react";
import { RecordWindow } from "@/components/ui/RecordWindow";
import { getDictionary } from "@/i18n/get";

// The window itself, so that it opens at once and the departure appears inside it when it has been read.
export default async function DepartureWindowLayout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  const [{ id }, { t }] = await Promise.all([params, getDictionary()]);
  return (
    <RecordWindow key={id} size="medium" heading={t.nav.umrahHajj} closeLabel={t.office.departures.back}>
      {children}
    </RecordWindow>
  );
}
