import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { Card, PageHeader } from "@/components/ui/primitives";
import { Pager } from "@/components/office/Pager";
import { PaymentsList } from "@/components/office/PaymentsList";
import { PaymentSummary } from "@/components/office/PaymentSummary";
import { RecordPaymentForm } from "@/components/office/RecordPaymentForm";
import type { OfficeLabels, PaymentRecordStatus, PaymentsPage } from "@/components/office/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.payments };
}

type Props = { searchParams: Promise<{ status?: string; page?: string }> };
const statuses: PaymentRecordStatus[] = ["submitted", "verified", "rejected"];

// The Payments area: payments waiting to be verified (by someone other than who recorded them), the verified and rejected ones, a summary of
// the money, and recording a payment. Real data, for the CEO and for staff the CEO gave the area to.
export default async function PaymentsPageRoute({ searchParams }: Props) {
  const [{ locale, t }, { user }, params] = await Promise.all([getDictionary(), requireSession(), searchParams]);
  if (!canAccess(user, "payments")) notFound();
  const labels: OfficeLabels = { office: t.office, services: t.services, auth: { errors: t.auth.errors } };
  const status = statuses.find((candidate) => candidate === params.status) ?? "submitted";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const data = await staffApiGet<PaymentsPage>(`/api/staff/payments?status=${status}&page=${page}`);
  const p = t.office.payments;
  const tabLabel: Record<PaymentRecordStatus, string> = { submitted: p.tabSubmitted, verified: p.tabVerified, rejected: p.tabRejected };
  const empty: Record<PaymentRecordStatus, string> = { submitted: p.noneSubmitted, verified: p.noneVerified, rejected: p.noneRejected };
  const tab = (active: boolean) =>
    `inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 ring-inset transition-colors ${active ? "bg-navy text-white ring-navy" : "bg-white text-navy ring-line hover:bg-surface"}`;

  return (
    <div className="grid max-w-5xl grid-cols-1 gap-5 lg:gap-6">
      <PageHeader title={t.nav.payments} subtitle={p.subtitle}>
        <RecordPaymentForm labels={labels} />
      </PageHeader>
      {data && <PaymentSummary today={data.summary.today} month={data.summary.month} labels={labels} locale={locale} />}
      <nav aria-label={t.nav.payments} className="flex flex-wrap gap-2">
        {statuses.map((candidate) => (
          <Link key={candidate} href={candidate === "submitted" ? "/payments" : `/payments?status=${candidate}`} aria-current={candidate === status ? "page" : undefined} className={tab(candidate === status)}>
            {tabLabel[candidate]}
            {data && (
              <span className={`rounded-full px-2 text-xs font-bold ${candidate === status ? "bg-white/20 text-white" : "bg-surface text-ink-muted"}`} dir="ltr">
                {data.summary.counts[candidate]}
              </span>
            )}
          </Link>
        ))}
      </nav>
      {!data ? (
        <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card>
      ) : data.items.length === 0 ? (
        <Card className="p-6 text-ink-muted">{empty[status]}</Card>
      ) : (
        <>
          <PaymentsList items={data.items} labels={labels} locale={locale} meId={user.id} />
          <Pager page={data.page} pageSize={data.pageSize} total={data.total} hrefFor={(next) => `/payments?status=${status}&page=${next}`} labels={labels} />
        </>
      )}
    </div>
  );
}
