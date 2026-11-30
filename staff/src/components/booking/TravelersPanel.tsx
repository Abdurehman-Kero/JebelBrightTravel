import { PassportBadge } from "@/components/office/chips";
import type { DocumentsState, TicketState, VisaState } from "@/components/office/types";
import type { BookingDetail, BookingTraveler } from "@/components/bookings/types";
import { isClosed } from "@/components/bookings/types";
import { Card } from "@/components/ui/primitives";
import { fieldClass } from "@/components/ui/Field";
import type { BookingLabels } from "./labels";

type Field = "documentsState" | "visaState" | "ticketState" | "roomType" | "kind";
type Cols = { visa: boolean; ticket: boolean; room: boolean };

/** Which of the two last columns matter for this service: visas for Umrah, Hajj and visa bookings; tickets for flights too. */
const columnsFor = (service: BookingDetail["service"]): Cols => ({
  visa: service === "umrah" || service === "hajj" || service === "visa",
  ticket: service === "umrah" || service === "hajj" || service === "flight",
  room: service === "umrah" || service === "hajj",
});

const documentStates = ["missing", "received", "verified"] as const satisfies readonly DocumentsState[];
const visaStates = ["not_needed", "preparing", "submitted", "approved", "rejected"] as const satisfies readonly VisaState[];
const ticketStates = ["not_needed", "pending", "issued"] as const satisfies readonly TicketState[];
const kindValues = ["adult", "child", "infant"] as const;
const roomValues = ["", "quad", "triple", "double", "single"] as const;

type Props = {
  booking: BookingDetail;
  labels: BookingLabels;
  busy: boolean;
  onChange: (travelerId: string, field: Field, value: string) => void;
  className?: string;
};

/** Each traveler with passport, documents, visa and ticket status (expiring passports are flagged). A table on very wide screens (the column beside the money panel is too narrow for five columns), cards otherwise. */
export function TravelersPanel({ booking, labels, busy, onChange, className = "" }: Props) {
  const t = labels.booking.travelers;
  const o = labels.office;
  const cols = columnsFor(booking.service);
  const open = !isClosed(booking.stage) && booking.stage !== "completed";
  const editable = open && booking.stage !== "new_request" && booking.stage !== "price_sent";
  // The type and the room decide the price, so they can be set from the first stage until the trip starts.
  const priceable = open && booking.stage !== "traveling";
  const head = "px-4 py-2.5 text-start text-xs font-semibold uppercase tracking-wider text-ink-muted";

  /** The status as a menu while the booking is being prepared, as plain words otherwise. */
  function select<V extends string>(traveler: BookingTraveler, field: Field, current: V, values: readonly V[], names: Record<V, string>, label: string) {
    if (!editable) return <span className="text-navy">{names[current]}</span>;
    return (
      <select
        aria-label={`${label}: ${traveler.name}`}
        value={current}
        disabled={busy}
        onChange={(event) => onChange(traveler.id, field, event.target.value)}
        className={`${fieldClass} h-10 min-w-40 py-0 text-sm`}
      >
        {values.map((value) => (
          <option key={value} value={value}>
            {names[value]}
          </option>
        ))}
      </select>
    );
  }

  /** A menu for the type or the room (they decide the price from the list), as plain words when they can no longer change. */
  function priced<V extends string>(traveler: BookingTraveler, field: "roomType" | "kind", current: V, values: readonly V[], names: Record<V, string>, label: string) {
    if (!priceable) return <span className="text-navy">{names[current]}</span>;
    return (
      <select aria-label={`${label}: ${traveler.name}`} value={current} disabled={busy} onChange={(event) => onChange(traveler.id, field, event.target.value)} className={`${fieldClass} h-10 min-w-36 py-0 text-sm`}>
        {values.map((value) => (
          <option key={value} value={value}>
            {names[value]}
          </option>
        ))}
      </select>
    );
  }
  const roomNames = { "": t.roomNone, ...o.rooms } as Record<(typeof roomValues)[number], string>;

  const cells = (traveler: BookingTraveler) => ({
    kind: priced(traveler, "kind", traveler.kind, kindValues, o.kinds, t.kind),
    room: priced(traveler, "roomType", (traveler.roomType ?? "") as (typeof roomValues)[number], roomValues, roomNames, t.room),
    passport: <PassportBadge state={traveler.passport} labels={labels} />,
    docs: select(traveler, "documentsState", traveler.documentsState, documentStates, o.documents, t.columns.docs),
    visa: select(traveler, "visaState", traveler.visaState, visaStates, o.visa, t.columns.visa),
    ticket: select(traveler, "ticketState", traveler.ticketState, ticketStates, o.ticket, t.columns.ticket),
  });

  if (booking.travelers.length === 0) {
    return (
      <Card className={`p-4 sm:p-6 ${className}`}>
        <h2 className="text-lg font-bold text-navy">{t.title}</h2>
        <p className="mt-3 text-ink-muted">{t.none}</p>
      </Card>
    );
  }

  return (
    <Card className={`p-0 ${className}`}>
      <h2 className="px-4 pb-1 pt-4 text-lg font-bold text-navy sm:px-6 sm:pt-5">
        {t.title} <span className="font-semibold text-ink-muted" dir="ltr">({booking.travelers.length})</span>
      </h2>

      <div className="hidden overflow-x-auto 2xl:block">
        <table className="mt-2 w-full text-sm">
          <thead className="border-y border-line bg-surface">
            <tr>
              <th scope="col" className={head}>{t.columns.name}</th>
              <th scope="col" className={head}>{t.kind}</th>
              {cols.room && <th scope="col" className={head}>{t.room}</th>}
              <th scope="col" className={head}>{t.columns.passport}</th>
              <th scope="col" className={head}>{t.columns.docs}</th>
              {cols.visa && <th scope="col" className={head}>{t.columns.visa}</th>}
              {cols.ticket && <th scope="col" className={head}>{t.columns.ticket}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {booking.travelers.map((traveler) => {
              const c = cells(traveler);
              return (
                <tr key={traveler.id}>
                  <th scope="row" dir="auto" className="px-4 py-3 text-start font-semibold text-navy">{traveler.name}</th>
                  <td className="px-4 py-3">{c.kind}</td>
                  {cols.room && <td className="px-4 py-3">{c.room}</td>}
                  <td className="px-4 py-3">{c.passport}</td>
                  <td className="px-4 py-3">{c.docs}</td>
                  {cols.visa && <td className="px-4 py-3">{c.visa}</td>}
                  {cols.ticket && <td className="px-4 py-3">{c.ticket}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line 2xl:hidden">
        {booking.travelers.map((traveler) => {
          const c = cells(traveler);
          const rows: [string, React.ReactNode][] = [[t.kind, c.kind], ...(cols.room ? [[t.room, c.room] as [string, React.ReactNode]] : []), [t.columns.passport, c.passport], [t.columns.docs, c.docs], ...(cols.visa ? [[t.columns.visa, c.visa] as [string, React.ReactNode]] : []), ...(cols.ticket ? [[t.columns.ticket, c.ticket] as [string, React.ReactNode]] : [])];
          return (
            <li key={traveler.id} className="grid grid-cols-1 gap-2 px-4 py-3.5">
              <p dir="auto" className="font-semibold text-navy">{traveler.name}</p>
              <dl className="grid grid-cols-1 gap-1.5 text-sm">
                {rows.map(([name, value]) => (
                  <div key={name} className="flex items-center justify-between gap-4">
                    <dt className="text-ink-muted">{name}</dt>
                    <dd className="text-end">{value}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
