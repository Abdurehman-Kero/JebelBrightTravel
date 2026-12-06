import Link from "next/link";
import { ChevronRight, CircleAlert, CircleCheck } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import type { Locale } from "@/i18n/config";
import { dayAndMonth, fmt } from "@/i18n/format";
import { departureDates } from "./departure-dates";
import { SeatsBar } from "./SeatsBar";
import { textIn } from "./format";
import type { DepartureListItem, OfficeLabels } from "./types";

type Props = { departure: DepartureListItem; labels: OfficeLabels; locale: Locale; /** A departure that has left: nobody has anything to chase. */ past: boolean };

/** One departure as a row that opens it: the day it leaves, the seats, and whether everyone is ready. */
export function DepartureCard({ departure, labels, locale, past }: Props) {
  const d = labels.office.departures;
  const { day, month } = dayAndMonth(departure.date, locale);
  const taken = fmt(d.seats, { sold: departure.seatsSold, total: departure.capacity });
  const left = departure.seatsLeft === 0 ? d.full : fmt(d.left, { n: departure.seatsLeft });
  const allReady = departure.readyTravelers === departure.travelers;

  return (
    <Link href={`/umrah-hajj/${departure.id}`} scroll={false} className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-[1.25rem] bg-white p-4 shadow-card ring-1 ring-line transition-shadow hover:shadow-pop hover:ring-royal/40 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6 sm:p-5">
      <span aria-hidden="true" className="grid size-16 content-center justify-items-center rounded-2xl bg-blue-100/60 text-royal sm:row-span-2 sm:size-20">
        <span className="text-2xl font-bold leading-none sm:text-3xl">{day}</span>
        <span className="mt-1 text-xs font-semibold">{month}</span>
      </span>

      <span className="min-w-0">
        <h2 className="text-lg font-bold text-night">{textIn(departure.level, locale)}</h2>
        <span className="block text-sm text-night-soft">{departureDates(departure, d, locale)}</span>
      </span>

      <ChevronRight className="hidden size-5 text-night-soft transition-colors group-hover:text-royal sm:row-span-2 sm:block rtl:-scale-x-100" aria-hidden="true" />

      <span className="col-span-2 grid gap-2 sm:col-span-1 sm:col-start-2">
        <SeatsBar sold={departure.seatsSold} held={departure.seatsHeld} capacity={departure.capacity} label={`${taken}, ${left}`} />
        <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span className="text-sm font-semibold text-night">{left}</span>
          {past || departure.travelers === 0 ? (
            <span className="text-sm text-night-soft">{departure.travelers === 0 ? d.noTravelers : fmt(d.travelers, { n: departure.travelers })}</span>
          ) : (
            <Chip tone={allReady ? "success" : "warning"} Icon={allReady ? CircleCheck : CircleAlert} className="!whitespace-normal">
              {allReady ? d.allReady : fmt(d.readyOf, { x: departure.readyTravelers, n: departure.travelers })}
            </Chip>
          )}
        </span>
      </span>
    </Link>
  );
}
