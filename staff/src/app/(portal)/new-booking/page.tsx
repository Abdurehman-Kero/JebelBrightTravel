import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getDictionary } from "@/i18n/get";
import { requireSession } from "@/lib/session";
import { NewBookingForm } from "@/components/bookings/NewBookingForm";
import { PageHeader } from "@/components/ui/primitives";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.newBooking.title };
}

// A booking made by staff for a customer who calls or walks in. Open to everyone who signs in (like the Inbox and Bookings).
export default async function NewBookingPage() {
  const [{ t, locale }] = await Promise.all([getDictionary(), requireSession()]);
  return (
    <div className="grid grid-cols-1 gap-5 lg:gap-6">
      <Link href="/bookings" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
        {t.booking.back}
      </Link>
      <PageHeader title={t.newBooking.title} subtitle={t.newBooking.subtitle} />
      <NewBookingForm t={{ newBooking: t.newBooking, services: t.services, office: t.office, auth: t.auth }} defaultLanguage={locale} />
    </div>
  );
}
