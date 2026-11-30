import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { fmt, formatDate } from "@/i18n/format";
import { requireSession, staffApiGet } from "@/lib/session";
import { buttonOutline, buttonPrimary } from "@/components/staff/styles";
import { fieldClass } from "@/components/ui/Field";
import { Card, PageHeader } from "@/components/ui/primitives";
import { ReportView } from "@/components/office/ReportView";
import type { OfficeLabels, ReportData } from "@/components/office/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.reports };
}

type Props = { searchParams: Promise<{ from?: string; to?: string }> };
const DAY = 86_400_000;
const isDay = (value: string | undefined): value is string => !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
const iso = (date: Date) => date.toISOString().slice(0, 10);

// The Reports area: how the business is doing over a period. Real data, internal money figures (decision D1: never on the website),
// for the CEO and for staff the CEO gave the area to.
export default async function ReportsPage({ searchParams }: Props) {
  const [{ locale, t }, { user }, params] = await Promise.all([getDictionary(), requireSession(), searchParams]);
  if (!canAccess(user, "reports")) notFound();
  const labels: OfficeLabels = { office: t.office, services: t.services, auth: { errors: t.auth.errors } };
  const from = isDay(params.from) ? params.from : undefined;
  const to = isDay(params.to) ? params.to : undefined;
  const query = new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) }).toString();
  const report = await staffApiGet<ReportData>(`/api/staff/reports${query ? `?${query}` : ""}`);
  const r = t.office.reports;
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const presets = [
    { label: r.last30, from: iso(new Date(today.getTime() - 29 * DAY)), to: iso(today) },
    { label: r.last90, from: iso(new Date(today.getTime() - 89 * DAY)), to: iso(today) },
    { label: r.thisYear, from: `${today.getUTCFullYear()}-01-01`, to: iso(today) },
  ];
  const pill = (active: boolean) => `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ring-1 ring-inset transition-colors ${active ? "bg-navy text-white ring-navy" : "bg-white text-navy ring-line hover:bg-surface"}`;
  const shown = report?.period;

  return (
    <div className="grid max-w-6xl grid-cols-1 gap-5 lg:gap-6">
      <PageHeader title={t.nav.reports} subtitle={r.subtitle}>
        {report && (
          <a href={`/api/staff/reports/bookings.csv?${new URLSearchParams({ from: report.period.from, to: report.period.to })}`} className={buttonOutline}>
            <Download className="size-4" aria-hidden="true" />
            {r.export}
          </a>
        )}
      </PageHeader>

      <Card className="grid grid-cols-1 gap-4 p-4 sm:p-5">
        <nav aria-label={r.period} className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <Link key={preset.label} href={`/reports?from=${preset.from}&to=${preset.to}`} aria-current={shown && shown.from === preset.from && shown.to === preset.to ? "page" : undefined} className={pill(!!shown && shown.from === preset.from && shown.to === preset.to)}>
              {preset.label}
            </Link>
          ))}
        </nav>
        <form action="/reports" method="get" className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="report-from" className="block text-sm font-semibold text-navy">
              {r.from}
            </label>
            <input id="report-from" name="from" type="date" defaultValue={shown?.from ?? from ?? ""} max={iso(today)} className={`${fieldClass} mt-1.5 h-12 w-44`} />
          </div>
          <div>
            <label htmlFor="report-to" className="block text-sm font-semibold text-navy">
              {r.to}
            </label>
            <input id="report-to" name="to" type="date" defaultValue={shown?.to ?? to ?? ""} max={iso(today)} className={`${fieldClass} mt-1.5 h-12 w-44`} />
          </div>
          <button type="submit" className={buttonPrimary}>
            {r.show}
          </button>
        </form>
        {shown && <p className="text-sm text-ink-muted">{fmt(r.periodText, { from: formatDate(shown.from, locale), to: formatDate(shown.to, locale) })}</p>}
      </Card>

      {!report ? <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card> : <ReportView report={report} labels={labels} locale={locale} canOpenDepartures={canAccess(user, "umrah_hajj")} />}
    </div>
  );
}
