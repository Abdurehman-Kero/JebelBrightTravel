import Link from "next/link";
import { canAccess, type StaffAccess } from "@jebel/shared";
import { PlaneTakeoff, Stamp } from "lucide-react";
import type { TodayData } from "@/components/bookings/types";
import type { Dictionary } from "@/i18n/dictionaries/en";

/**
 * Coming departures and visas waiting for a decision: small links under the activity, only while there is something. (Without the Payments area
 * the departures already have a card at the top.)
 */
export function AlsoWaiting({ t, stats, person }: { t: Dictionary; stats: TodayData["stats"]; person: StaffAccess }) {
  const c = t.today.cards;
  const items = [
    ...(canAccess(person, "payments") ? [{ key: "departures", href: "/bookings?view=departing", Icon: PlaneTakeoff, count: stats.departures.count, title: c.departures.title }] : []),
    { key: "visas", href: "/bookings?view=visa", Icon: Stamp, count: stats.visas.count, title: c.visas.title },
  ].filter((item) => item.count > 0);
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map(({ key, href, Icon, count, title }) => (
        <li key={key}>
          <Link href={href} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-night ring-1 ring-line hover:ring-royal">
            <Icon className="size-4 shrink-0 text-royal" aria-hidden="true" />
            {title}
            <span className="rounded-full bg-blue-100/80 px-2 text-xs font-bold text-royal" dir="ltr">
              {count}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
