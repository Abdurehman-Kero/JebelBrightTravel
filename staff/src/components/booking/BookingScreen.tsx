import { notFound } from "next/navigation";
import { canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { BookingWorkspace } from "@/components/booking/BookingWorkspace";
import { bookingLabels } from "@/components/booking/labels";
import type { BookingDetail, DepartureOption } from "@/components/bookings/types";

/**
 * One booking, from the database: where it is, the price and the money, the travelers, the documents, and what happened so far. Shown as a
 * page of its own and in the window over the bookings list. `action=price` opens the price form at once (from the Inbox).
 */
export async function BookingScreen({ reference, action }: { reference: string; action?: string | string[] }) {
  const { user } = await requireSession();
  const booking = await staffApiGet<BookingDetail>(`/api/staff/bookings/${encodeURIComponent(reference)}`);
  if (!booking) notFound();

  const { locale, t } = await getDictionary();
  const canPrice = booking.stage === "new_request" || booking.stage === "price_sent";
  // The departure picker is for Umrah and Hajj bookings that can still change.
  const pickable = (booking.service === "umrah" || booking.service === "hajj") && ["new_request", "price_sent", "pending_payment", "confirmed", "in_progress", "ready_to_travel"].includes(booking.stage);
  const departures = pickable ? await staffApiGet<DepartureOption[]>(`/api/staff/bookings/${encodeURIComponent(booking.reference)}/departures`) : null;

  return (
    <BookingWorkspace
      key={booking.reference}
      booking={booking}
      labels={bookingLabels(t)}
      locale={locale}
      meId={user.id}
      isAdmin={user.role === "admin"}
      departures={departures}
      initialPanel={action === "price" && canPrice ? "price" : null}
      canRecordPayments={canAccess(user, "payments")}
    />
  );
}
