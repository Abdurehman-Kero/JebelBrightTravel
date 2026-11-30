import Link from "next/link";
import { Card } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { Birr } from "./Birr";
import { DocumentsText, PassportBadge, PaymentBadge, StageBadge, TicketText, VisaText } from "./chips";
import type { DepartureDetail, OfficeLabels } from "./types";

const th = "px-3 py-2.5 text-start text-xs font-semibold uppercase tracking-wider text-ink-muted";
const td = "px-3 py-3 align-top";

/** The bookings of a departure: cards on phones, a table from `md`. A booking opens its page; a customer opens their profile. */
export function BookingsOnDeparture({ bookings, labels, locale }: { bookings: DepartureDetail["bookings"]; labels: OfficeLabels; locale: Locale }) {
  const d = labels.office.departures;
  if (bookings.length === 0) return <Card className="p-5 text-ink-muted">{d.noBookings}</Card>;
  return (
    <>
      <ul className="grid grid-cols-1 gap-3 md:hidden">
        {bookings.map((booking) => (
          <li key={booking.reference}>
            <Card className="grid grid-cols-1 gap-2 p-4">
              <p className="flex flex-wrap items-baseline justify-between gap-2">
                <Link href={`/bookings/${booking.reference}`} dir="ltr" className="font-semibold text-sky-700 hover:underline">
                  {booking.reference}
                </Link>
                <span className="text-sm text-ink-muted">{fmt(labels.office.customers.people, { n: booking.travelers })}</span>
              </p>
              <Link href={`/customers/${booking.customer.id}`} dir="auto" className="font-semibold text-navy hover:underline">
                {booking.customer.name}
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <StageBadge stage={booking.stage} labels={labels} />
                <PaymentBadge status={booking.paymentStatus} labels={labels} />
              </div>
              <p className="text-sm text-ink-muted">
                {d.colBalance}: <Birr santim={booking.totalSantim === null ? null : Math.max(0, booking.totalSantim - booking.paidSantim)} locale={locale} className="font-semibold text-navy" />
              </p>
            </Card>
          </li>
        ))}
      </ul>
      <Card className="hidden overflow-hidden md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-surface">
            <tr>
              <th className={th}>{d.colRef}</th>
              <th className={th}>{d.colCustomer}</th>
              <th className={th}>{d.colPeople}</th>
              <th className={th}>{d.colStage}</th>
              <th className={th}>{d.colPayment}</th>
              <th className={th}>{d.colBalance}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {bookings.map((booking) => (
              <tr key={booking.reference}>
                <td className={td}>
                  <Link href={`/bookings/${booking.reference}`} dir="ltr" className="font-semibold text-sky-700 hover:underline">
                    {booking.reference}
                  </Link>
                </td>
                <td className={td}>
                  <Link href={`/customers/${booking.customer.id}`} dir="auto" className="font-medium text-navy hover:underline">
                    {booking.customer.name}
                  </Link>
                </td>
                <td className={td}>{booking.travelers}</td>
                <td className={td}>
                  <StageBadge stage={booking.stage} labels={labels} />
                </td>
                <td className={td}>
                  <PaymentBadge status={booking.paymentStatus} labels={labels} />
                </td>
                <td className={td}>
                  <Birr santim={booking.totalSantim === null ? null : Math.max(0, booking.totalSantim - booking.paidSantim)} locale={locale} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}

/** Every traveler of a departure with the paperwork that decides whether they can go: passport, documents, visa, ticket, room. */
export function TravelersOnDeparture({ travelers, labels, locale }: { travelers: DepartureDetail["travelers"]; labels: OfficeLabels; locale: Locale }) {
  const d = labels.office.departures;
  if (travelers.length === 0) return <Card className="p-5 text-ink-muted">{d.noTravelers}</Card>;
  return (
    <>
      <ul className="grid grid-cols-1 gap-3 md:hidden">
        {travelers.map((traveler) => (
          <li key={traveler.id}>
            <Card className="grid grid-cols-1 gap-2 p-4">
              <p className="flex flex-wrap items-baseline justify-between gap-2">
                <span dir="auto" className="break-words font-semibold text-navy">
                  {traveler.fullName}
                </span>
                <span dir="ltr" className="text-xs text-ink-muted">
                  {traveler.reference}
                </span>
              </p>
              <p className="text-sm text-ink-muted">{[labels.office.kinds[traveler.kind], traveler.roomType ? labels.office.rooms[traveler.roomType] : null].filter(Boolean).join(" · ")}</p>
              <div>
                <PassportBadge state={traveler.passport} labels={labels} />
              </div>
              <DocumentsText state={traveler.documents} labels={labels} />
              <VisaText state={traveler.visa} labels={labels} />
              <TicketText state={traveler.ticket} labels={labels} />
            </Card>
          </li>
        ))}
      </ul>
      <Card className="hidden overflow-hidden md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-surface">
            <tr>
              <th className={th}>{d.colName}</th>
              <th className={th}>{d.colRoom}</th>
              <th className={th}>{d.colPassport}</th>
              <th className={th}>{d.colDocuments}</th>
              <th className={th}>{d.colVisa}</th>
              <th className={th}>{d.colTicket}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {travelers.map((traveler) => (
              <tr key={traveler.id}>
                <td className={td}>
                  <span dir="auto" className="block font-medium text-navy">
                    {traveler.fullName}
                  </span>
                  <span dir="ltr" className="block text-xs text-ink-muted">
                    {traveler.reference} · {labels.office.kinds[traveler.kind]}
                  </span>
                </td>
                <td className={td}>{traveler.roomType ? labels.office.rooms[traveler.roomType] : "-"}</td>
                <td className={td}>
                  <PassportBadge state={traveler.passport} labels={labels} />
                  {traveler.passportExpiry && (
                    <span dir="ltr" className="mt-1 block text-xs text-ink-muted">
                      {formatDate(traveler.passportExpiry, locale)}
                    </span>
                  )}
                </td>
                <td className={td}>
                  <DocumentsText state={traveler.documents} labels={labels} />
                </td>
                <td className={td}>
                  <VisaText state={traveler.visa} labels={labels} />
                </td>
                <td className={td}>
                  <TicketText state={traveler.ticket} labels={labels} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
