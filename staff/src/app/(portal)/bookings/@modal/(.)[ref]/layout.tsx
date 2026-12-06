import type { ReactNode } from "react";
import { RecordWindow } from "@/components/ui/RecordWindow";
import { getDictionary } from "@/i18n/get";

// The window itself, so that it opens at once and the booking appears inside it when it has been read.
export default async function BookingWindowLayout({ children, params }: { children: ReactNode; params: Promise<{ ref: string }> }) {
  const [{ ref }, { t }] = await Promise.all([params, getDictionary()]);
  return (
    <RecordWindow key={ref} label={ref} heading={t.nav.bookings} closeLabel={t.booking.back}>
      {children}
    </RecordWindow>
  );
}
