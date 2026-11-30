import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { fmt, formatDate } from "@/i18n/format";
import { requireSession, staffApiGet } from "@/lib/session";
import { buttonOutline } from "@/components/staff/styles";
import { Card, PageHeader } from "@/components/ui/primitives";
import { Birr } from "@/components/office/Birr";
import { DepartureOpsForm } from "@/components/office/DepartureOpsForm";
import { BookingsOnDeparture, TravelersOnDeparture } from "@/components/office/DepartureTables";
import { ReadyBar, SeatsBar } from "@/components/office/SeatsBar";
import { textIn } from "@/components/office/format";
import type { DepartureDetail, OfficeLabels } from "@/components/office/types";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.umrahHajj };
}

// One departure: seats, readiness, the group and flights (editable), internal prices, the manifest, the bookings and every traveler.
export default async function DeparturePage({ params }: Props) {
  const [{ id }, { locale, t }, { user }] = await Promise.all([params, getDictionary(), requireSession()]);
  if (!canAccess(user, "umrah_hajj")) notFound();
  const departure = await staffApiGet<DepartureDetail>(`/api/staff/umrah-hajj/departures/${encodeURIComponent(id)}`);
  if (!departure) notFound();
  const labels: OfficeLabels = { office: t.office, services: t.services, auth: { errors: t.auth.errors } };
  const d = t.office.departures;
  const people = departure.travelers.length;
  const days = departure.returnDate ? Math.round((Date.parse(departure.returnDate) - Date.parse(departure.date)) / 86_400_000) : null;
  const seats = fmt(d.seats, { sold: departure.seatsSold, total: departure.capacity });
  const priceRows = [
    { key: "adult", label: t.office.kinds.adult, pick: (price: DepartureDetail["prices"][number]) => price.adultSantim },
    { key: "child", label: t.office.kinds.child, pick: (price: DepartureDetail["prices"][number]) => price.childSantim },
    { key: "infant", label: t.office.kinds.infant, pick: (price: DepartureDetail["prices"][number]) => price.infantSantim },
  ];

  return (
    <div className="grid max-w-6xl grid-cols-1 gap-5 lg:gap-6">
      <Link href="/umrah-hajj" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
        {d.back}
      </Link>
      <PageHeader
        title={`${textIn(departure.level, locale)} · ${formatDate(departure.date, locale)}`}
        subtitle={[departure.returnDate ? fmt(d.returns, { date: formatDate(departure.returnDate, locale) }) : null, days !== null ? fmt(d.days, { n: days }) : null].filter(Boolean).join(" · ")}
      >
        <a href={`/api/staff/umrah-hajj/departures/${departure.id}/manifest.csv`} className={buttonOutline}>
          <Download className="size-4" aria-hidden="true" />
          {d.manifest}
        </a>
      </PageHeader>
      <p className="-mt-2 max-w-3xl text-sm text-ink-muted">{d.manifestHelp}</p>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
        <Card className="grid grid-cols-1 content-start gap-3 p-5">
          <h2 className="font-bold text-navy">{seats}</h2>
          <SeatsBar sold={departure.seatsSold} held={departure.seatsHeld} capacity={departure.capacity} label={seats} />
          <p className="text-sm text-ink-muted">
            {departure.seatsLeft === 0 ? d.full : fmt(d.left, { n: departure.seatsLeft })}
            {departure.seatsHeld > 0 && ` · ${fmt(d.held, { n: departure.seatsHeld })}`}
          </p>
          <p className="text-xs text-ink-muted">{d.seatsNote}</p>
          {canAccess(user, "website") && (
            <Link href="/website/departures" className="w-fit text-sm font-semibold text-sky-700 hover:underline">
              {t.website.sections.departures.title}
            </Link>
          )}
        </Card>
        <Card className="grid grid-cols-1 content-start gap-3 p-5">
          <h2 className="font-bold text-navy">{fmt(d.travelers, { n: people })}</h2>
          {people === 0 ? (
            <p className="text-sm text-ink-muted">{d.noTravelers}</p>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              <ReadyBar label={fmt(d.readyDocuments, { x: departure.ready.documents, n: people })} done={departure.ready.documents} total={people} />
              <ReadyBar label={fmt(d.readyVisa, { x: departure.ready.visa, n: people })} done={departure.ready.visa} total={people} />
              <ReadyBar label={fmt(d.readyTickets, { x: departure.ready.tickets, n: people })} done={departure.ready.tickets} total={people} />
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_28rem] lg:gap-6">
        <Card className="p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-navy">{d.ops}</h2>
          <DepartureOpsForm labels={labels} departure={departure} />
        </Card>
        <Card className="p-5">
          <h2 className="text-lg font-bold text-navy">{d.prices}</h2>
          <p className="mt-1 text-sm text-ink-muted">{d.pricesHelp}</p>
          {departure.prices.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">{d.noPrices}</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="py-2 pe-3 text-start text-xs font-semibold uppercase tracking-wider text-ink-muted" />
                    {departure.prices.map((price) => (
                      <th key={price.roomType ?? "any"} className="px-2 py-2 text-start text-xs font-semibold text-navy">
                        {price.roomType ? t.office.rooms[price.roomType] : "-"}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {priceRows.map((row) => (
                    <tr key={row.key}>
                      <th scope="row" className="py-2 pe-3 text-start font-medium text-ink-muted">
                        {row.label}
                      </th>
                      {departure.prices.map((price) => (
                        <td key={price.roomType ?? "any"} className="px-2 py-2 font-semibold text-navy">
                          <Birr santim={row.pick(price)} locale={locale} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <section aria-labelledby="dep-bookings" className="grid grid-cols-1 gap-3">
        <h2 id="dep-bookings" className="text-lg font-bold text-navy">
          {d.bookingsTitle} <span className="font-medium text-ink-muted">({departure.bookings.length})</span>
        </h2>
        <BookingsOnDeparture bookings={departure.bookings} labels={labels} locale={locale} />
      </section>
      <section aria-labelledby="dep-travelers" className="grid grid-cols-1 gap-3">
        <h2 id="dep-travelers" className="text-lg font-bold text-navy">
          {d.travelersTitle} <span className="font-medium text-ink-muted">({people})</span>
        </h2>
        <TravelersOnDeparture travelers={departure.travelers} labels={labels} locale={locale} />
      </section>
    </div>
  );
}
