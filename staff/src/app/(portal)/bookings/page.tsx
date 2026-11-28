import type { Metadata } from "next";
import { filterBookings, parseFilters } from "@/data/rules";
import { bookings } from "@/data/sample";
import { fmt } from "@/i18n/format";
import { getDictionary } from "@/i18n/get";
import { BookingsResults, FilterBar, ViewTabs } from "@/components/bookings/BookingsList";
import { PageHeader } from "@/components/ui/primitives";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.bookings };
}

// The bookings list: saved views, search and a service filter, all kept in the address (?view=&q=&service=).
export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const { locale, t } = await getDictionary();
  const params = await searchParams;
  const filters = parseFilters(params);
  const list = filterBookings(bookings, filters);
  return (
    <div className="grid grid-cols-1 gap-5 lg:gap-6">
      <PageHeader title={t.bookings.title} subtitle={fmt(t.bookings.count, { n: list.length })} />
      <ViewTabs t={t} filters={filters} />
      <FilterBar t={t} filters={filters} autoFocus={params.focus === "1"} />
      <BookingsResults t={t} locale={locale} list={list} />
    </div>
  );
}
