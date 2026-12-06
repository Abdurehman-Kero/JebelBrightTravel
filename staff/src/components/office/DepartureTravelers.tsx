import Link from "next/link";
import { ChevronRight, CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Card } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import { Birr } from "./Birr";
import type { DepartureDetail, OfficeLabels, Paperwork } from "./types";

type Traveler = DepartureDetail["travelers"][number];
type Booking = DepartureDetail["bookings"][number];

/** One thing a traveler is missing, in words: red when it went wrong (an expired passport, a refused visa). */
function Missing({ what, traveler, labels }: { what: Paperwork; traveler: Traveler; labels: OfficeLabels }) {
  const o = labels.office;
  const text = { passport: o.passport[traveler.passport], documents: o.documents[traveler.documents], visa: o.visa[traveler.visa], ticket: o.ticket[traveler.ticket] }[what];
  const wrong = (what === "passport" && traveler.passport === "expired") || (what === "visa" && traveler.visa === "rejected");
  return (
    <Chip tone={wrong ? "danger" : "warning"} Icon={wrong ? TriangleAlert : CircleAlert} className="!whitespace-normal">
      {text}
    </Chip>
  );
}

function Money({ booking, labels, locale }: { booking: Booking; labels: OfficeLabels; locale: Locale }) {
  const d = labels.office.departures;
  if (booking.totalSantim === null) return <Chip>{d.noPrice}</Chip>;
  const owed = booking.totalSantim - booking.paidSantim;
  if (owed <= 0) return <Chip tone="success" Icon={CircleCheck}>{labels.office.payment.paid}</Chip>;
  return (
    <Chip tone="warning" className="!whitespace-normal">
      {d.tileMoney}: <Birr santim={owed} locale={locale} />
    </Chip>
  );
}

/**
 * Everyone on a departure, one box per booking: who to call it by, what is left to pay, and under it each traveler with either "Ready" or
 * what they are still missing. The top of the box opens the booking, which is where all of it is changed.
 */
export function DepartureTravelers({ departure, labels, locale }: { departure: DepartureDetail; labels: OfficeLabels; locale: Locale }) {
  const d = labels.office.departures;
  if (departure.bookings.length === 0) return <Card className="p-5 text-night-soft">{d.noBookings}</Card>;
  return (
    <ul className="grid grid-cols-1 gap-3">
      {departure.bookings.map((booking) => {
        const people = departure.travelers.filter((traveler) => traveler.reference === booking.reference);
        return (
          <li key={booking.reference}>
            <Card className="overflow-hidden">
              <Link href={`/bookings/${booking.reference}`} className="group flex items-center gap-3 bg-blue-50/60 px-4 py-3 transition-colors hover:bg-blue-50 sm:px-5">
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <span className="min-w-0">
                    <span dir="auto" className="block break-words font-bold text-night">{booking.customer.name}</span>
                    <bdi dir="ltr" className="block text-xs text-night-soft">{booking.reference}</bdi>
                  </span>
                  <Money booking={booking} labels={labels} locale={locale} />
                </span>
                <ChevronRight className="size-5 shrink-0 text-night-soft group-hover:text-royal rtl:-scale-x-100" aria-hidden="true" />
              </Link>
              {people.length === 0 ? (
                <p className="border-t border-line px-4 py-3 text-sm text-night-soft sm:px-5">{d.noTravelers}</p>
              ) : (
                <ul className="divide-y divide-line border-t border-line">
                  {people.map((traveler) => (
                    <li key={traveler.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-5">
                      <div className="min-w-0">
                        <p dir="auto" className="break-words font-semibold text-night">{traveler.fullName}</p>
                        <p className="text-xs text-night-soft">{[labels.office.kinds[traveler.kind], traveler.roomType ? labels.office.rooms[traveler.roomType] : null].filter(Boolean).join(" · ")}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {traveler.needs.length === 0 ? (
                          <Chip tone="success" Icon={CircleCheck}>{d.ready}</Chip>
                        ) : (
                          traveler.needs.map((what) => <Missing key={what} what={what} traveler={traveler} labels={labels} />)
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
