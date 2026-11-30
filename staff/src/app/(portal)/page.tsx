import type { Metadata } from "next";
import { fmt, formatDate } from "@/i18n/format";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { ActionCards } from "@/components/today/ActionCards";
import { ActivityFeed, TaskList } from "@/components/today/TasksAndActivity";
import type { TodayData } from "@/components/bookings/types";
import { Card, PageHeader } from "@/components/ui/primitives";

/** Today's date in Addis Ababa (the agency's day), as YYYY-MM-DD. */
const addisDay = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Addis_Ababa" }).format(
    new Date(),
  );

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.today };
}

// Today: what needs action now (docs/plan/04-staff-portal.md). The six numbers, the person's tasks and the latest activity all come from the
// database, the same bookings the lists show, so a card and the list behind it always agree.
export default async function TodayPage() {
  const [{ locale, t }, { user }] = await Promise.all([
    getDictionary(),
    requireSession(),
  ]);
  const today = await staffApiGet<TodayData>("/api/staff/bookings/today");
  return (
    <div className="grid grid-cols-1 gap-6 lg:gap-8">
      <div>
        <p className="text-sm font-semibold text-sky-700">
          {fmt(t.common.greeting, { name: user.name.split(" ")[0] })}
        </p>
        <PageHeader
          title={t.today.title}
          subtitle={formatDate(addisDay(), locale)}
        />
      </div>
      {today ? (
        <>
          <ActionCards t={t} stats={today.stats} person={user} />
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-8">
            <TaskList t={t} tasks={today.tasks} />
            <ActivityFeed t={t} locale={locale} activity={today.activity} />
          </div>
        </>
      ) : (
        <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card>
      )}
    </div>
  );
}
