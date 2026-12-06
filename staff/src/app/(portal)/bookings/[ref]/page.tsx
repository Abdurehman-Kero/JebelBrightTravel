import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getDictionary } from "@/i18n/get";
import { requireSession } from "@/lib/session";
import { BookingScreen } from "@/components/booking/BookingScreen";

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ action?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ref } = await params;
  return { title: ref };
}

// A booking as a page of its own: opened from the Inbox, the Dashboard, a link or a refresh. From the bookings list it opens in a window
// instead (`../@modal`).
export default async function BookingPage({ params, searchParams }: Props) {
  await requireSession();
  const [{ ref }, { action }, { t }] = await Promise.all([params, searchParams, getDictionary()]);

  return (
    <div data-record-page className="grid grid-cols-1 gap-4 lg:gap-5">
      <Link href="/bookings" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
        {t.booking.back}
      </Link>
      <BookingScreen reference={ref} action={action} />
    </div>
  );
}
