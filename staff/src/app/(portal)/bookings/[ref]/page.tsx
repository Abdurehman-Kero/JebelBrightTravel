import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canAccess } from "@jebel/shared";
import { ArrowLeft } from "lucide-react";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { BookingWorkspace } from "@/components/booking/BookingWorkspace";
import { bookingLabels } from "@/components/booking/labels";
import type { BookingDetail, DepartureOption } from "@/components/bookings/types";

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ action?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ref } = await params;
  return { title: ref };
}

// One booking, from the database: where it is, the price and the money, the travelers, the documents, and what happened so far.
// `?action=price` opens the price form at once (from the Inbox).
export default async function BookingPage({ params, searchParams }: Props) {
  const { user } = await requireSession();
  const [{ ref }, { action }] = await Promise.all([params, searchParams]);
  const booking = await staffApiGet<BookingDetail>(`/api/staff/bookings/${encodeURIComponent(ref)}`);
  if (!booking) notFound();

  const { locale, t } = await getDictionary();
  const canPrice = booking.stage === "new_request" || booking.stage === "price_sent";
  // The departure picker is for Umrah and Hajj bookings that can still change.
  const pickable = (booking.service === "umrah" || booking.service === "hajj") && ["new_request", "price_sent", "pending_payment", "confirmed", "in_progress", "ready_to_travel"].includes(booking.stage);
  const departures = pickable ? await staffApiGet<DepartureOption[]>(`/api/staff/bookings/${encodeURIComponent(booking.reference)}/departures`) : null;

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <Link href="/bookings" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
        {t.booking.back}
      </Link>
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
    </div>
  );
}
