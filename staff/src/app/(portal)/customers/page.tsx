import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Search } from "lucide-react";
import { canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { fmt } from "@/i18n/format";
import { requireSession, staffApiGet } from "@/lib/session";
import { buttonOutline, buttonPrimary } from "@/components/staff/styles";
import { fieldClass } from "@/components/ui/Field";
import { Card, PageHeader } from "@/components/ui/primitives";
import { CustomerList } from "@/components/office/CustomerList";
import { Pager } from "@/components/office/Pager";
import type { CustomersPage, OfficeLabels } from "@/components/office/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.customers };
}

type Props = { searchParams: Promise<{ q?: string; page?: string }> };

// The Customers area: everyone who asked or booked. Real data (the database), for the CEO and for staff who have the area (on by default).
export default async function CustomersPage({ searchParams }: Props) {
  const [{ locale, t }, { user }, params] = await Promise.all([getDictionary(), requireSession(), searchParams]);
  if (!canAccess(user, "customers")) notFound();
  const labels: OfficeLabels = { office: t.office, services: t.services, auth: { errors: t.auth.errors } };
  const q = (params.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const query = new URLSearchParams({ ...(q ? { q } : {}), page: String(page) });
  const data = await staffApiGet<CustomersPage>(`/api/staff/customers?${query}`);
  const c = t.office.customers;
  const hrefFor = (next: number) => `/customers?${new URLSearchParams({ ...(q ? { q } : {}), ...(next > 1 ? { page: String(next) } : {}) })}`.replace(/\?$/, "");

  return (
    <div className="grid max-w-6xl grid-cols-1 gap-5 lg:gap-6">
      <PageHeader title={t.nav.customers} subtitle={c.subtitle} />
      <form action="/customers" method="get" role="search" className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 sm:max-w-md">
          <label htmlFor="customer-search" className="block text-sm font-semibold text-navy">
            {c.searchLabel}
          </label>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input id="customer-search" name="q" type="search" defaultValue={q} placeholder={c.searchHint} className={`${fieldClass} h-12 ps-10`} />
          </div>
        </div>
        <button type="submit" className={buttonPrimary}>
          {t.office.common.search}
        </button>
        {q && (
          <Link href="/customers" className={buttonOutline}>
            {t.office.common.clear}
          </Link>
        )}
      </form>

      {!data ? (
        <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card>
      ) : data.items.length === 0 ? (
        <Card className="p-6 text-ink-muted">{q ? c.noMatch : c.none}</Card>
      ) : (
        <>
          <p className="text-sm text-ink-muted">{fmt(t.office.common.found, { n: data.total })}</p>
          <CustomerList items={data.items} labels={labels} locale={locale} />
          <Pager page={data.page} pageSize={data.pageSize} total={data.total} hrefFor={hrefFor} labels={labels} />
        </>
      )}
    </div>
  );
}
