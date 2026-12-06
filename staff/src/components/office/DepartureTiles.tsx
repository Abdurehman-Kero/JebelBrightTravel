import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { Birr } from "./Birr";
import type { DepartureDetail, OfficeLabels } from "./types";

function Tile({ label, value, note, wide = false }: { label: string; value: ReactNode; note: string; wide?: boolean }) {
  return (
    <li className={`rounded-[1.25rem] bg-white p-4 shadow-card ring-1 ring-line ${wide ? "col-span-2 sm:col-span-1" : ""}`}>
      <p className="text-sm font-semibold text-night-soft">{label}</p>
      <p className="mt-1 text-2xl font-bold text-night">{value}</p>
      <p className="mt-1 text-sm text-night-soft">{note}</p>
    </li>
  );
}

/** The three things asked about a departure: is there room, is everyone ready, and who still owes money. */
export function DepartureTiles({ departure, labels, locale }: { departure: DepartureDetail; labels: OfficeLabels; locale: Locale }) {
  const d = labels.office.departures;
  const people = departure.travelers.length;
  const needing = people - departure.readyTravelers;
  const owed = departure.bookings.map((booking) => (booking.totalSantim === null ? 0 : Math.max(0, booking.totalSantim - booking.paidSantim)));
  const owing = owed.filter((santim) => santim > 0).length;
  const money = departure.bookings.length === 0 ? d.noBookings : owing > 0 ? fmt(d.owing, { n: owing }) : departure.bookings.some((booking) => booking.totalSantim === null) ? d.noPrice : d.allPaid;
  const seats = [fmt(d.seats, { sold: departure.seatsSold, total: departure.capacity }), departure.seatsHeld > 0 ? fmt(d.held, { n: departure.seatsHeld }) : null].filter(Boolean).join(" · ");

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <Tile label={d.tileSeats} value={departure.seatsLeft === 0 ? d.full : departure.seatsLeft} note={seats} />
      <Tile label={d.tileReady} value={<bdi dir="ltr">{departure.readyTravelers} / {people}</bdi>} note={people === 0 ? d.noTravelers : needing === 0 ? d.allReady : fmt(d.needing, { n: needing })} />
      <Tile wide label={d.tileMoney} value={<Birr santim={owed.reduce((sum, santim) => sum + santim, 0)} locale={locale} />} note={money} />
    </ul>
  );
}
