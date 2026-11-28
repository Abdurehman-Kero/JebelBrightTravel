import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { bookings, staff } from "@/data/sample";
import { getDictionary } from "@/i18n/get";
import { BookingWorkspace } from "@/components/booking/BookingWorkspace";
import type { People } from "@/components/booking/historyText";
import { bookingLabels } from "@/components/booking/labels";

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ action?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ref } = await params;
  return { title: ref };
}

// One booking: where it is, the price and the money, the travelers, the documents, and what happened so far. The
// buttons work on the sample booking in the browser (nothing is saved). `?action=price` opens the price form at once.
export default async function BookingPage({ params, searchParams }: Props) {
  const [{ ref }, { action }] = await Promise.all([params, searchParams]);
  const booking = bookings.find((b) => b.ref === ref);
  if (!booking) notFound();

  const { locale, t } = await getDictionary();
  const people = Object.fromEntries(Object.values(staff).map((s) => [s.id, { name: s.name, initials: s.initials, role: s.role }])) as People;
  const canPrice = booking.stage === "request" || booking.stage === "priced";

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-5">
      <Link href="/bookings" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
        {t.booking.back}
      </Link>
      <BookingWorkspace key={booking.ref} initial={booking} labels={bookingLabels(t)} locale={locale} people={people} initialPanel={action === "price" && canPrice ? "price" : null} />
    </div>
  );
}
