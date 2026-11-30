import { Card } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import { Birr } from "./Birr";
import type { MoneySummary, OfficeLabels, PaymentMethod } from "./types";

function Totals({ title, summary, labels, locale }: { title: string; summary: MoneySummary; labels: OfficeLabels; locale: Locale }) {
  const methods = (Object.keys(labels.office.methods) as PaymentMethod[]).filter((method) => summary.byMethod[method] > 0);
  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold text-ink-muted">{title}</h2>
      <p className="mt-1 text-2xl font-bold text-navy">
        <Birr santim={summary.totalSantim} locale={locale} />
      </p>
      {methods.length > 0 && (
        <dl className="mt-3 grid grid-cols-1 gap-1 text-sm">
          {methods.map((method) => (
            <div key={method} className="flex items-baseline justify-between gap-3">
              <dt className="text-ink-muted">{labels.office.methods[method]}</dt>
              <dd className="font-semibold text-navy">
                <Birr santim={summary.byMethod[method]} locale={locale} />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}

/** What was verified today and this month, by how it was paid: the daily cash and bank summary. */
export function PaymentSummary({ today, month, labels, locale }: { today: MoneySummary; month: MoneySummary; labels: OfficeLabels; locale: Locale }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Totals title={labels.office.payments.today} summary={today} labels={labels} locale={locale} />
      <Totals title={labels.office.payments.month} summary={month} labels={labels} locale={locale} />
    </div>
  );
}
