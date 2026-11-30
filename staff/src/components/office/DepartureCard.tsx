import Link from "next/link";
import { CalendarDays, ChevronRight, Users } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Card } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { ReadyBar, SeatsBar } from "./SeatsBar";
import { textIn } from "./format";
import type { DepartureListItem, OfficeLabels } from "./types";

/** One departure as a card that opens its page: the level, the dates, how full it is, who is booked and how ready they are. */
export function DepartureCard({ departure, labels, locale }: { departure: DepartureListItem; labels: OfficeLabels; locale: Locale }) {
  const d = labels.office.departures;
  const days = departure.returnDate ? Math.round((Date.parse(departure.returnDate) - Date.parse(departure.date)) / 86_400_000) : null;
  const seats = fmt(d.seats, { sold: departure.seatsSold, total: departure.capacity });
  return (
    <Link href={`/umrah-hajj/${departure.id}`} className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700">
      <Card className="flex h-full flex-col gap-4 p-5 transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-pop group-hover:ring-sky">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-navy">{textIn(departure.level, locale)}</h2>
            <p className="mt-1 flex items-center gap-2 text-sm text-ink-muted">
              <CalendarDays className="size-4 shrink-0 text-sky-700" aria-hidden="true" />
              <span>
                {fmt(d.leaves, { date: formatDate(departure.date, locale) })}
                {departure.returnDate && ` · ${fmt(d.returns, { date: formatDate(departure.returnDate, locale) })}`}
                {days !== null && ` · ${fmt(d.days, { n: days })}`}
              </span>
            </p>
          </div>
          {departure.seatsLeft === 0 ? <Chip tone="neutral">{d.full}</Chip> : <ChevronRight className="mt-1 size-5 shrink-0 text-ink-muted transition-colors group-hover:text-navy rtl:-scale-x-100" aria-hidden="true" />}
        </div>

        <div>
          <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
            <span className="font-semibold text-navy">{seats}</span>
            <span className="text-ink-muted">{departure.seatsLeft === 0 ? d.full : fmt(d.left, { n: departure.seatsLeft })}</span>
          </p>
          <div className="mt-1.5">
            <SeatsBar sold={departure.seatsSold} held={departure.seatsHeld} capacity={departure.capacity} label={`${seats}, ${fmt(d.left, { n: departure.seatsLeft })}`} />
          </div>
          {departure.seatsHeld > 0 && <p className="mt-1 text-xs text-ink-muted">{fmt(d.held, { n: departure.seatsHeld })}</p>}
        </div>

        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-navy">
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-4 text-sky-700" aria-hidden="true" />
            {fmt(d.bookings, { n: departure.bookings })}
          </span>
          <span>{fmt(d.travelers, { n: departure.travelers })}</span>
        </p>

        {departure.travelers > 0 && (
          <div className="grid grid-cols-1 gap-2.5">
            <ReadyBar label={fmt(d.readyDocuments, { x: departure.ready.documents, n: departure.travelers })} done={departure.ready.documents} total={departure.travelers} />
            <ReadyBar label={fmt(d.readyVisa, { x: departure.ready.visa, n: departure.travelers })} done={departure.ready.visa} total={departure.travelers} />
            <ReadyBar label={fmt(d.readyTickets, { x: departure.ready.tickets, n: departure.travelers })} done={departure.ready.tickets} total={departure.travelers} />
          </div>
        )}

        <p className="mt-auto text-sm text-ink-muted">{departure.groupLeaderName ? fmt(d.leader, { name: departure.groupLeaderName }) : d.noLeader}</p>
      </Card>
    </Link>
  );
}
