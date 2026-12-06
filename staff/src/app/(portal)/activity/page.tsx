import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ActivityPage } from "@/components/bookings/types";
import { Pager } from "@/components/office/Pager";
import { ActivityList } from "@/components/today/ActivityList";
import { Card, PageHeader } from "@/components/ui/primitives";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.today.activity.pageTitle };
}

// "See all" of the Dashboard's recent activity: everything that happened on the bookings, a page at a time. Open to everyone who signs in.
export default async function AllActivityPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [{ locale, t }, query] = await Promise.all([getDictionary(), searchParams, requireSession()]);
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const data = await staffApiGet<ActivityPage>(`/api/staff/bookings/activity?page=${page}`);
  const a = t.today.activity;
  return (
    <div className="grid max-w-3xl grid-cols-1 gap-5">
      <Link href="/" className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-royal hover:underline">
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        {t.nav.today}
      </Link>
      <PageHeader title={a.pageTitle} subtitle={a.pageSubtitle} />
      {data ? (
        <>
          <Card className="p-4 sm:p-6">{data.items.length === 0 ? <p className="text-ink-muted">{a.empty}</p> : <ActivityList t={t} locale={locale} items={data.items} />}</Card>
          <Pager page={data.page} pageSize={data.pageSize} total={data.total} hrefFor={(next) => `/activity?page=${next}`} labels={t} />
        </>
      ) : (
        <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card>
      )}
    </div>
  );
}
