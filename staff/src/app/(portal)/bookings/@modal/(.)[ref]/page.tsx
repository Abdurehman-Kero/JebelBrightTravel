import type { Metadata } from "next";
import { BookingScreen } from "@/components/booking/BookingScreen";
import { requireSession } from "@/lib/session";

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ action?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ref } = await params;
  return { title: ref };
}

// A booking opened from the bookings tab: the same screen as its own page, inside the window over the list.
export default async function BookingWindowPage({ params, searchParams }: Props) {
  await requireSession();
  const [{ ref }, { action }] = await Promise.all([params, searchParams]);
  return <BookingScreen reference={ref} action={action} />;
}
