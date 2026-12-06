import Link from "next/link";
import { historyText } from "@/components/booking/historyText";
import type { ActivityItem } from "@/components/bookings/types";
import { minutesSinceIso } from "@/components/office/format";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { initialsOf } from "@/i18n/format";
import { ago } from "@/i18n/time";

/** What happened, newest first, along a line with a dot for each entry: who, what, on which booking and how long ago. */
export function ActivityList({ t, locale, items }: { t: Dictionary; locale: Locale; items: ActivityItem[] }) {
  return (
    <ol className="grid grid-cols-1">
      {items.map((event, index) => (
        <li key={event.id} className="relative flex gap-3 py-2.5 ps-6">
          {/* The line runs from the first dot to the last one. */}
          {items.length > 1 && <span aria-hidden="true" className={`absolute start-[0.3rem] w-0.5 bg-royal/20 ${index === 0 ? "bottom-0 top-6" : index === items.length - 1 ? "top-0 h-6" : "inset-y-0"}`} />}
          <span aria-hidden="true" className={`absolute start-0 top-5 size-3 rounded-full ${index === 0 ? "bg-royal" : "bg-royal/70"}`} />
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-100/60 text-xs font-bold text-night">
            {initialsOf(event.who ?? event.customer)}
          </span>
          <div className="min-w-0">
            <p dir="auto" className="text-sm leading-snug text-night">
              {historyText({ id: event.id, type: event.type, who: event.who ? { id: "", name: event.who } : null, text: event.text, data: event.data, createdAt: event.createdAt }, t, locale)}
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-muted">
              <Link href={`/bookings/${event.reference}`} className="inline-block py-0.5 font-semibold text-royal hover:underline" dir="ltr">
                {event.reference}
              </Link>
              <span aria-hidden="true">•</span>
              {ago(minutesSinceIso(event.createdAt), t.common.time)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
