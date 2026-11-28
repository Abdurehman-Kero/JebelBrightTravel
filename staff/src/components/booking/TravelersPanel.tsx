import type { ReactNode } from "react";
import { Check, CircleAlert, CircleX, Clock, Minus, TriangleAlert } from "lucide-react";
import { stageIndex } from "@/data/core";
import type { Booking, Traveler } from "@/data/types";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { Card, StatusText } from "@/components/ui/primitives";
import type { BookingLabels } from "./labels";

type Cols = { visa: boolean; ticket: boolean };

/** Which of the two last columns matter for this service: visas for Umrah, Hajj and visa bookings; tickets for flights too. */
const columnsFor = (service: Booking["service"]): Cols => ({
  visa: service === "umrah" || service === "hajj" || service === "visas",
  ticket: service === "umrah" || service === "hajj" || service === "flights",
});

/** The four status cells of one traveler. The same cells are used by the table and by the phone cards. */
function travelerCells(traveler: Traveler, booking: Booking, labels: BookingLabels, locale: Locale): Record<"passport" | "docs" | "visa" | "ticket", ReactNode> {
  const t = labels.booking.travelers;
  const p = traveler.passport;
  const collecting = stageIndex(booking.stage) >= stageIndex("deposit");
  const date = p.expires ? formatDate(p.expires, locale) : "";

  const passport =
    p.state === "ok" ? (
      <StatusText tone="ok" Icon={Check}>{fmt(t.passport.ok, { date })}</StatusText>
    ) : p.state === "expiring" ? (
      <StatusText tone="warn" Icon={TriangleAlert}>{fmt(t.passport.expiring, { date })}</StatusText>
    ) : (
      <StatusText tone="bad" Icon={CircleX}>{t.passport.missing}</StatusText>
    );

  const missing = traveler.docs.need - traveler.docs.have;
  const docs =
    missing <= 0 ? (
      <StatusText tone="ok" Icon={Check}>{t.docs.complete}</StatusText>
    ) : traveler.docs.have === 0 && !collecting ? (
      <StatusText tone="muted" Icon={Minus}>{t.docs.none}</StatusText>
    ) : (
      <StatusText tone="warn" Icon={CircleAlert}>{fmt(t.docs.missing, { n: missing })}</StatusText>
    );

  const visa =
    traveler.visa === "done" ? (
      <StatusText tone="ok" Icon={Check}>{t.visa.done}</StatusText>
    ) : traveler.visa === "progress" ? (
      <StatusText tone="info" Icon={Clock}>{t.visa.progress}</StatusText>
    ) : (
      <StatusText tone="muted" Icon={Minus}>{t.visa.none}</StatusText>
    );

  const ticket =
    traveler.ticket === "done" ? (
      <StatusText tone="ok" Icon={Check}>{t.ticket.done}</StatusText>
    ) : (
      <StatusText tone="muted" Icon={Minus}>{t.ticket.none}</StatusText>
    );

  return { passport, docs, visa, ticket };
}

/** Each traveler with passport, documents, visa and ticket status (expiring passports are flagged). Table on wide screens, cards on phones. */
export function TravelersPanel({ booking, labels, locale, className = "" }: { booking: Booking; labels: BookingLabels; locale: Locale; className?: string }) {
  const t = labels.booking.travelers;
  const cols = columnsFor(booking.service);
  const rows = booking.travelers.map((traveler) => ({ traveler, cells: travelerCells(traveler, booking, labels, locale) }));
  const head = "px-4 py-2.5 text-start text-xs font-semibold uppercase tracking-wider text-ink-muted";

  return (
    <Card className={`p-0 ${className}`}>
      <h2 className="px-4 pb-1 pt-4 text-lg font-bold text-navy sm:px-6 sm:pt-5">
        {t.title} <span className="font-semibold text-ink-muted" dir="ltr">({booking.travelers.length})</span>
      </h2>

      <div className="hidden overflow-x-auto md:block">
        <table className="mt-2 w-full text-sm">
          <thead className="border-y border-line bg-surface">
            <tr>
              <th scope="col" className={head}>{t.columns.name}</th>
              <th scope="col" className={head}>{t.columns.passport}</th>
              <th scope="col" className={head}>{t.columns.docs}</th>
              {cols.visa && <th scope="col" className={head}>{t.columns.visa}</th>}
              {cols.ticket && <th scope="col" className={head}>{t.columns.ticket}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ traveler, cells }) => (
              <tr key={traveler.name}>
                <th scope="row" className="px-4 py-3 text-start font-semibold text-navy">{traveler.name}</th>
                <td className="px-4 py-3">{cells.passport}</td>
                <td className="px-4 py-3">{cells.docs}</td>
                {cols.visa && <td className="px-4 py-3">{cells.visa}</td>}
                {cols.ticket && <td className="px-4 py-3">{cells.ticket}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line md:hidden">
        {rows.map(({ traveler, cells }) => (
          <li key={traveler.name} className="grid grid-cols-1 gap-2 px-4 py-3.5">
            <p className="font-semibold text-navy">{traveler.name}</p>
            <dl className="grid grid-cols-1 gap-1.5 text-sm">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-muted">{t.columns.passport}</dt>
                <dd className="text-end">{cells.passport}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-muted">{t.columns.docs}</dt>
                <dd className="text-end">{cells.docs}</dd>
              </div>
              {cols.visa && (
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-muted">{t.columns.visa}</dt>
                  <dd className="text-end">{cells.visa}</dd>
                </div>
              )}
              {cols.ticket && (
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-ink-muted">{t.columns.ticket}</dt>
                  <dd className="text-end">{cells.ticket}</dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ul>
    </Card>
  );
}
