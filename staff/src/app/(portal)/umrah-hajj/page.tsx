import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { Card, PageHeader } from "@/components/ui/primitives";
import { DepartureCard } from "@/components/office/DepartureCard";
import type { DepartureListItem, OfficeLabels } from "@/components/office/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.umrahHajj };
}

type Props = { searchParams: Promise<{ scope?: string }> };

// The Umrah & Hajj area: the departures with their seats, bookings and readiness. Real data, for the CEO and staff who have the area.
export default async function UmrahHajjPage({ searchParams }: Props) {
  const [{ locale, t }, { user }, params] = await Promise.all([getDictionary(), requireSession(), searchParams]);
  if (!canAccess(user, "umrah_hajj")) notFound();
  const scope = params.scope === "past" ? "past" : "upcoming";
  const labels: OfficeLabels = { office: t.office, services: t.services, auth: { errors: t.auth.errors } };
  const departures = await staffApiGet<DepartureListItem[]>(`/api/staff/umrah-hajj/departures?scope=${scope}`);
  const d = t.office.departures;
  const tab = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ring-1 ring-inset transition-colors ${active ? "bg-navy text-white ring-navy" : "bg-white text-navy ring-line hover:bg-surface"}`;

  return (
    <div className="grid max-w-6xl grid-cols-1 gap-5 lg:gap-6">
      <PageHeader title={t.nav.umrahHajj} subtitle={d.subtitle} />
      <nav aria-label={t.nav.umrahHajj} className="flex flex-wrap gap-2">
        <Link href="/umrah-hajj" aria-current={scope === "upcoming" ? "page" : undefined} className={tab(scope === "upcoming")}>
          {d.upcoming}
        </Link>
        <Link href="/umrah-hajj?scope=past" aria-current={scope === "past" ? "page" : undefined} className={tab(scope === "past")}>
          {d.past}
        </Link>
      </nav>
      {!departures ? (
        <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card>
      ) : departures.length === 0 ? (
        <Card className="p-6 text-ink-muted">
          <p>{d.none}</p>
          {canAccess(user, "website") && (
            <Link href="/website/departures" className="mt-3 inline-flex min-h-11 items-center font-semibold text-sky-700 hover:underline">
              {t.website.sections.departures.title}
            </Link>
          )}
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {departures.map((departure) => (
            <li key={departure.id}>
              <DepartureCard departure={departure} labels={labels} locale={locale} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
