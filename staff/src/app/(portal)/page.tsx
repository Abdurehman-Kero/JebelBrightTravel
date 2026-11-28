import type { Metadata } from "next";
import { ME, staff } from "@/data/sample";
import { todayStats } from "@/data/rules";
import { fmt } from "@/i18n/format";
import { getDictionary } from "@/i18n/get";
import { ActionCards } from "@/components/today/ActionCards";
import { ActivityFeed, TaskList } from "@/components/today/TasksAndActivity";
import { PageHeader } from "@/components/ui/primitives";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.today };
}

// Today: what needs action now (docs/plan/04-staff-portal.md). The six numbers come from the same sample bookings the
// lists show, so a card and the list behind it always agree.
export default async function TodayPage() {
  const { locale, t } = await getDictionary();
  const me = staff[ME];
  return (
    <div className="grid grid-cols-1 gap-6 lg:gap-8">
      <div>
        <p className="text-sm font-semibold text-sky-700">{fmt(t.common.greeting, { name: me.name.split(" ")[0] })}</p>
        <PageHeader title={t.today.title} subtitle={t.today.subtitle} />
      </div>
      <ActionCards t={t} stats={todayStats()} />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-8">
        <TaskList t={t} />
        <ActivityFeed t={t} locale={locale} />
      </div>
    </div>
  );
}
