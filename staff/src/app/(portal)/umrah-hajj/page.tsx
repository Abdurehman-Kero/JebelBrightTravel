import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { pillOutline } from "@/components/inbox/styles";
import { Card } from "@/components/ui/primitives";
import { DepartureCard } from "@/components/office/DepartureCard";
import type { DepartureListItem, OfficeLabels } from "@/components/office/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.umrahHajj };
}

type Props = { searchParams: Promise<{ scope?: string }> };

// The Umrah & Hajj area: the departures one under another, soonest first. Real data, for the CEO and staff who have the area.
export default async function UmrahHajjPage({ searchParams }: Props) {
  const [{ locale, t }, { user }, params] = await Promise.all([getDictionary(), requireSession(), searchParams]);
  if (!canAccess(user, "umrah_hajj")) notFound();
  const past = params.scope === "past";
  const labels: OfficeLabels = { office: t.office, services: t.services, auth: { errors: t.auth.errors } };
  const departures = await staffApiGet<DepartureListItem[]>(`/api/staff/umrah-hajj/departures?scope=${past ? "past" : "upcoming"}`);
  const d = t.office.departures;
  const tab = (active: boolean) => `inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold transition-colors ${active ? "bg-night-btn text-white" : "text-night hover:bg-blue-50"}`;

  return (
    <div className="grid max-w-[60rem] grid-cols-1 gap-5 lg:-mt-1">
      <div className="border-b border-line pb-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-night sm:text-[2.5rem] sm:leading-tight">{t.nav.umrahHajj}</h1>
          {canAccess(user, "website") && (
            <Link href="/website/departures" className={pillOutline}>
              <Pencil className="size-4" aria-hidden="true" />
              {d.editDates}
            </Link>
          )}
        </div>
        <p className="mt-1 text-night-soft sm:text-[1.05rem]">{d.subtitle}</p>
      </div>

      <nav aria-label={t.nav.umrahHajj} className="flex w-fit gap-1 rounded-full bg-white p-1 ring-1 ring-line">
        <Link href="/umrah-hajj" aria-current={past ? undefined : "page"} className={tab(!past)}>
          {d.upcoming}
        </Link>
        <Link href="/umrah-hajj?scope=past" aria-current={past ? "page" : undefined} className={tab(past)}>
          {d.past}
        </Link>
      </nav>

      {!departures ? (
        <Card className="p-6 text-danger">{t.auth.errors.unavailable}</Card>
      ) : departures.length === 0 ? (
        <Card className="p-6 text-night-soft">{d.none}</Card>
      ) : (
        <ul className="grid grid-cols-1 gap-3">
          {departures.map((departure) => (
            <li key={departure.id}>
              <DepartureCard departure={departure} labels={labels} locale={locale} past={past} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
