import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { canAccess } from "@jebel/shared";
import { pillOutline } from "@/components/inbox/styles";
import { getDictionary } from "@/i18n/get";
import { requireSession, staffApiGet } from "@/lib/session";
import { departureDates } from "./departure-dates";
import { DepartureExtras } from "./DepartureExtras";
import { DepartureTiles } from "./DepartureTiles";
import { DepartureTravelers } from "./DepartureTravelers";
import { textIn } from "./format";
import type { DepartureDetail, OfficeLabels } from "./types";

/**
 * One departure: room, readiness and money at a glance, then everyone who travels, with the group leader, flights and prices folded away.
 * Shown as a page of its own and in the window over the departures. People without the Umrah & Hajj area get "not found".
 */
export async function DepartureScreen({ id }: { id: string }) {
  const [{ locale, t }, { user }] = await Promise.all([getDictionary(), requireSession()]);
  if (!canAccess(user, "umrah_hajj")) notFound();
  const departure = await staffApiGet<DepartureDetail>(`/api/staff/umrah-hajj/departures/${encodeURIComponent(id)}`);
  if (!departure) notFound();
  const labels: OfficeLabels = { office: t.office, services: t.services, auth: { errors: t.auth.errors } };
  const d = t.office.departures;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-night sm:text-3xl">{textIn(departure.level, locale)}</h1>
          <p className="mt-1 text-night-soft">{departureDates(departure, d, locale)}</p>
        </div>
        {departure.travelers.length > 0 && (
          <a href={`/api/staff/umrah-hajj/departures/${departure.id}/manifest.csv`} title={d.manifestHelp} className={pillOutline}>
            <Download className="size-4" aria-hidden="true" />
            {d.manifest}
          </a>
        )}
      </div>

      <DepartureTiles departure={departure} labels={labels} locale={locale} />

      <section aria-labelledby="dep-travelers" className="grid grid-cols-1 gap-3">
        <h2 id="dep-travelers" className="text-lg font-bold text-night">
          {d.travelersTitle} <span className="font-medium text-night-soft">({departure.travelers.length})</span>
        </h2>
        <DepartureTravelers departure={departure} labels={labels} locale={locale} />
      </section>

      <DepartureExtras departure={departure} labels={labels} locale={locale} />
    </>
  );
}
