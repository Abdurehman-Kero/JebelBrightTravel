import type { Metadata } from "next";
import { canAccess } from "@jebel/shared";
import { fmt, formatDayTitle } from "@/i18n/format";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import type { TodayData } from "@/components/bookings/types";
import { AlsoWaiting } from "@/components/today/AlsoWaiting";
import { addisNow, dayPart } from "@/components/today/dashboard";
import { DashboardHero } from "@/components/today/DashboardHero";
import { MyTasks } from "@/components/today/MyTasks";
import { RecentActivity } from "@/components/today/RecentActivity";
import { StatCards } from "@/components/today/StatCards";
import { TodayOverview } from "@/components/today/TodayOverview";
import { Card } from "@/components/ui/primitives";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.today };
}

// The Dashboard: what needs action now (docs/plan/04-staff-portal.md). The numbers, the person's tasks, the latest activity and today's figures all
// come from the database, the same bookings the lists show, so a card and the list behind it always agree.
export default async function DashboardPage() {
  const [{ locale, t }, { user }] = await Promise.all([getDictionary(), requireSession()]);
  const today = await staffApiGet<TodayData>("/api/staff/bookings/today");
  const { date, hour } = addisNow();
  return (
    <div className="mx-auto grid max-w-[100rem] grid-cols-1 gap-4 lg:-mb-8 lg:-mt-4 lg:gap-5">
      <DashboardHero hello={fmt(t.common.greeting, { name: user.name.split(" ")[0] })} greeting={t.today[dayPart(hour)]} line={fmt(t.today.headline, { date: formatDayTitle(date, locale) })} quote={t.today.quote} />
      {today ? (
        <>
          <StatCards t={t} locale={locale} stats={today.stats} person={user} />
          <div className="grid grid-cols-1 items-start gap-4 lg:gap-5 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
            <div className="grid grid-cols-1 gap-3.5">
              <MyTasks t={t} tasks={today.tasks} completed={today.completed} />
              {today.overview && <TodayOverview t={t} locale={locale} overview={today.overview} canSeeReports={canAccess(user, "reports")} />}
            </div>
            <div className="grid grid-cols-1 gap-3.5">
              <RecentActivity t={t} locale={locale} items={today.activity} />
              <AlsoWaiting t={t} stats={today.stats} person={user} />
            </div>
          </div>
        </>
      ) : (
        <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card>
      )}
    </div>
  );
}
