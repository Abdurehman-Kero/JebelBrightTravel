import Link from "next/link";
import { Card } from "@/components/ui/primitives";
import { serviceLabelKey, type ServiceKey } from "@/components/website/types";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate, formatNumber } from "@/i18n/format";
import { Birr } from "./Birr";
import { SeatsBar } from "./SeatsBar";
import { percent, textIn } from "./format";
import type { OfficeLabels, PaymentMethod, ReportData } from "./types";

const th = "px-3 py-2.5 text-start text-xs font-semibold uppercase tracking-wider text-ink-muted";
const td = "px-3 py-2.5";

function Stat({ title, value, help }: { title: string; value: React.ReactNode; help?: string }) {
  return (
    <Card className="p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-ink-muted">{title}</h3>
      <p className="mt-1 text-2xl font-bold text-navy">{value}</p>
      {help && <p className="mt-1 text-xs text-ink-muted">{help}</p>}
    </Card>
  );
}

const reasonKey = { price_too_high: "reasonPriceTooHigh", chose_other_agency: "reasonChoseOther", changed_plans: "reasonChangedPlans", no_answer: "reasonNoAnswer", other: "reasonOther" } as const;

/** "35 min" under an hour, "2.5 h" above: how long a request waits for its price on average. */
function waiting(minutes: number, labels: OfficeLabels): string {
  const r = labels.office.reports;
  return minutes < 60 ? fmt(r.minutes, { n: minutes }) : fmt(r.hours, { n: Math.round((minutes / 60) * 10) / 10 });
}

/** The figures of one period: the headline numbers, why requests were lost, the breakdowns by service and month, and the state of things now. */
export function ReportView({ report, labels, locale, canOpenDepartures }: { report: ReportData; labels: OfficeLabels; locale: Locale; canOpenDepartures: boolean }) {
  const r = labels.office.reports;
  const lostEntries = Object.entries(report.lostByReason).sort(([, a], [, b]) => b - a);
  const methods = (Object.keys(labels.office.methods) as PaymentMethod[]).filter((method) => report.revenue.byMethod[method] > 0);

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat title={r.requests} value={formatNumber(report.requests, locale)} />
        <Stat title={r.won} value={formatNumber(report.won, locale)} />
        <Stat title={r.lost} value={formatNumber(report.lost, locale)} />
        <Stat title={r.open} value={formatNumber(report.open, locale)} />
        <Stat title={r.conversion} value={report.conversionRate === null ? "-" : `${formatNumber(Math.round(report.conversionRate * 100), locale)}%`} help={r.conversionHelp} />
        <Stat title={r.avgPrice} value={report.avgMinutesToPrice === null ? "-" : waiting(report.avgMinutesToPrice, labels)} />
        <Stat title={r.wonValue} value={<Birr santim={report.wonValueSantim} locale={locale} />} />
        <Stat
          title={r.revenue}
          value={<Birr santim={report.revenue.totalSantim} locale={locale} />}
          help={methods.map((method) => `${labels.office.methods[method]}: ${formatNumber(Math.round(report.revenue.byMethod[method] / 100), locale)}`).join(" · ") || undefined}
        />
        <Stat title={r.outstanding} value={<Birr santim={report.outstandingSantim} locale={locale} />} help={r.outstandingHelp} />
      </div>

      {lostEntries.length > 0 && (
        <section aria-labelledby="lost-title" className="grid grid-cols-1 gap-3">
          <h2 id="lost-title" className="text-lg font-bold text-navy">
            {r.lostReasons}
          </h2>
          <Card className="grid grid-cols-1 gap-3 p-5">
            {lostEntries.map(([reason, count]) => (
              <div key={reason}>
                <p className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-navy">{r[reasonKey[reason as keyof typeof reasonKey] ?? "reasonOther"]}</span>
                  <span dir="ltr" className="font-semibold text-navy">
                    {count}
                  </span>
                </p>
                <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface ring-1 ring-inset ring-line">
                  <div className="h-full bg-navy" style={{ width: `${percent(count, report.lost)}%` }} />
                </div>
              </div>
            ))}
          </Card>
        </section>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <section aria-labelledby="service-title" className="grid grid-cols-1 gap-3">
          <h2 id="service-title" className="text-lg font-bold text-navy">
            {r.byService}
          </h2>
          {report.byService.length === 0 ? (
            <Card className="p-5 text-ink-muted">{r.nothing}</Card>
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-line bg-surface">
                  <tr>
                    <th className={th}>{r.colService}</th>
                    <th className={th}>{r.colRequests}</th>
                    <th className={th}>{r.colWon}</th>
                    <th className={th}>{r.colLost}</th>
                    <th className={th}>{r.colValue}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {report.byService.map((row) => (
                    <tr key={row.service}>
                      <td className={`${td} font-medium text-navy`}>{labels.services[serviceLabelKey[row.service as ServiceKey]] ?? row.service}</td>
                      <td className={td}>{row.requests}</td>
                      <td className={td}>{row.won}</td>
                      <td className={td}>{row.lost}</td>
                      <td className={td}>
                        <Birr santim={row.wonValueSantim} locale={locale} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </section>

        <section aria-labelledby="month-title" className="grid grid-cols-1 gap-3">
          <h2 id="month-title" className="text-lg font-bold text-navy">
            {r.byMonth}
          </h2>
          {report.byMonth.length === 0 ? (
            <Card className="p-5 text-ink-muted">{r.nothing}</Card>
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-line bg-surface">
                  <tr>
                    <th className={th}>{r.colMonth}</th>
                    <th className={th}>{r.colRequests}</th>
                    <th className={th}>{r.colWon}</th>
                    <th className={th}>{r.colRevenue}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {report.byMonth.map((row) => (
                    <tr key={row.month}>
                      <td className={`${td} font-medium text-navy`} dir="ltr">
                        {row.month}
                      </td>
                      <td className={td}>{row.requests}</td>
                      <td className={td}>{row.won}</td>
                      <td className={td}>
                        <Birr santim={row.revenueSantim} locale={locale} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <section aria-labelledby="load-title" className="grid grid-cols-1 gap-3">
          <h2 id="load-title" className="text-lg font-bold text-navy">
            {r.load}
          </h2>
          {report.departureLoad.length === 0 ? (
            <Card className="p-5 text-ink-muted">{r.nothing}</Card>
          ) : (
            <Card className="divide-y divide-line">
              {report.departureLoad.map((departure) => {
                const seats = fmt(r.seatsOf, { sold: departure.seatsSold, held: departure.seatsHeld, total: departure.capacity });
                const title = `${textIn(departure.level, locale)} · ${formatDate(departure.date, locale)}`;
                return (
                  <div key={departure.id} className="grid grid-cols-1 gap-1.5 p-4">
                    {canOpenDepartures ? (
                      <Link href={`/umrah-hajj/${departure.id}`} className="font-semibold text-navy hover:underline">
                        {title}
                      </Link>
                    ) : (
                      <p className="font-semibold text-navy">{title}</p>
                    )}
                    <SeatsBar sold={departure.seatsSold} held={departure.seatsHeld} capacity={departure.capacity} label={seats} />
                    <p className="text-xs text-ink-muted">{seats}</p>
                  </div>
                );
              })}
            </Card>
          )}
        </section>

        <section aria-labelledby="work-title" className="grid grid-cols-1 gap-3">
          <h2 id="work-title" className="text-lg font-bold text-navy">
            {r.workload}
          </h2>
          {report.workload.length === 0 ? (
            <Card className="p-5 text-ink-muted">{r.nothing}</Card>
          ) : (
            <Card className="divide-y divide-line">
              {report.workload.map((row) => (
                <p key={row.staff ?? "none"} className="flex items-baseline justify-between gap-3 p-4">
                  <span dir="auto" className={row.staff ? "font-medium text-navy" : "text-ink-muted"}>
                    {row.staff ?? r.unassigned}
                  </span>
                  <span dir="ltr" className="font-bold text-navy">
                    {row.open}
                  </span>
                </p>
              ))}
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}
