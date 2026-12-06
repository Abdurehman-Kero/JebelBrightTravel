import Link from "next/link";
import { ArrowRight, CalendarDays, ChartNoAxesColumnIncreasing, Check, Clock, type LucideIcon } from "lucide-react";
import type { TodayData } from "@/components/bookings/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt, formatNumber } from "@/i18n/format";
import { splitMinutes } from "./dashboard";

/** Today at a glance: the requests that came in, everything that happened, and the person's own time in the portal. */
export function TodayOverview({ t, locale, overview, canSeeReports }: { t: Dictionary; locale: Locale; overview: NonNullable<TodayData["overview"]>; canSeeReports: boolean }) {
  const o = t.today.overview;
  const { h, m } = splitMinutes(overview.activeMinutes);
  const figures: { Icon: LucideIcon; value: string; label: string; help?: string }[] = [
    { Icon: CalendarDays, value: formatNumber(overview.newBookings, locale), label: o.newBookings },
    { Icon: Check, value: formatNumber(overview.activities, locale), label: o.activities },
    { Icon: Clock, value: h > 0 ? fmt(o.hours, { h, m }) : fmt(o.minutes, { m }), label: o.activeTime, help: o.activeTimeHelp },
  ];
  return (
    <section aria-labelledby="overview-title" className="@container rounded-2xl bg-blue-50/70 p-4 shadow-card ring-1 ring-line sm:px-6">
      <div className="flex items-center gap-3">
        <ChartNoAxesColumnIncreasing className="size-6 shrink-0 text-royal" strokeWidth={3} aria-hidden="true" />
        <h2 id="overview-title" className="text-lg font-bold text-night">
          {o.title}
        </h2>
      </div>
      <div className="mt-2 flex flex-col gap-3 @lg:flex-row @lg:items-center @lg:justify-between">
        <dl className="grid min-w-0 flex-1 grid-cols-3">
          {figures.map(({ Icon, value, label, help }) => (
            <div key={label} title={help} className="flex min-w-0 flex-col gap-1.5 border-s border-night/10 px-2.5 first:border-s-0 first:ps-0 @lg:flex-row @lg:items-center @lg:gap-2 @lg:px-2.5 @2xl:gap-3 @2xl:px-4">
              <Icon className="size-6 shrink-0 text-night @2xl:size-7" aria-hidden="true" />
              <div className="flex min-w-0 flex-col">
                <dt className="order-2 text-xs leading-snug text-ink-muted @2xl:text-sm">{label}</dt>
                <dd className="order-1 text-xl font-bold leading-tight text-night">
                  <bdi>{value}</bdi>
                </dd>
              </div>
            </div>
          ))}
        </dl>
        <Link href={canSeeReports ? "/reports" : "/bookings"} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2.5 rounded-full bg-night-btn px-5 text-sm font-semibold text-white transition-colors hover:bg-royal">
          {canSeeReports ? o.reports : o.bookings}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
