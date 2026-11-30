import type { Metadata } from "next";
import { fmt } from "@/i18n/format";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { bookingsApiPath, BookingsResults, FilterBar, parseFilters, ViewTabs } from "@/components/bookings/BookingsList";
import type { BookingList } from "@/components/bookings/types";
import { Card, PageHeader } from "@/components/ui/primitives";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.bookings };
}

// The bookings list, from the database: saved views, search and a service filter, all kept in the address (?view=&q=&service=&page=).
export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const [{ locale, t }, { user }, params] = await Promise.all([getDictionary(), requireSession(), searchParams]);
  const filters = parseFilters(params);
  const data = await staffApiGet<BookingList>(bookingsApiPath(filters));
  return (
    <div className="grid grid-cols-1 gap-5 lg:gap-6">
      <PageHeader title={t.bookings.title} subtitle={fmt(t.bookings.count, { n: data?.total ?? 0 })} />
      {data ? (
        <>
          <ViewTabs t={t} filters={filters} counts={data.counts} />
          <FilterBar t={t} filters={filters} autoFocus={params.focus === "1"} />
          <BookingsResults t={t} locale={locale} data={data} filters={filters} meId={user.id} />
        </>
      ) : (
        <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card>
      )}
    </div>
  );
}
