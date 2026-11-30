import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { canAccess } from "@jebel/shared";
import { getDictionary } from "@/i18n/get";
import { fmt, formatDate, initialsOf } from "@/i18n/format";
import { requireSession, staffApiGet } from "@/lib/session";
import { Avatar, Card, PageHeader } from "@/components/ui/primitives";
import { serviceLabelKey } from "@/components/website/types";
import { Birr } from "@/components/office/Birr";
import { CustomerEditor } from "@/components/office/CustomerEditor";
import { PassportBadge, PaymentBadge, StageBadge } from "@/components/office/chips";
import { dayOf, textIn } from "@/components/office/format";
import type { CustomerDetail, OfficeLabels } from "@/components/office/types";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: t.nav.customers };
}

// One customer: who they are, the people they travel with (passport warnings), every booking, and the profile staff may correct.
export default async function CustomerPage({ params }: Props) {
  const [{ id }, { locale, t }, { user }] = await Promise.all([params, getDictionary(), requireSession()]);
  if (!canAccess(user, "customers")) notFound();
  const customer = await staffApiGet<CustomerDetail>(`/api/staff/customers/${encodeURIComponent(id)}`);
  if (!customer) notFound();
  const labels: OfficeLabels = { office: t.office, services: t.services, auth: { errors: t.auth.errors } };
  const c = t.office.customers;
  const consentLine = customer.consentAt ? fmt(c.consent, { date: formatDate(dayOf(customer.consentAt), locale) }) : c.noConsent;

  return (
    <div className="grid max-w-6xl grid-cols-1 gap-5 lg:gap-6">
      <Link href="/customers" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-sky-700 hover:underline">
        <ArrowLeft className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
        {c.back}
      </Link>
      <PageHeader title={customer.name} subtitle={fmt(c.since, { date: formatDate(dayOf(customer.createdAt), locale) })}>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-navy">
          <a href={`tel:${customer.phone}`} dir="ltr" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-sky-700">
            <Phone className="size-4 text-sky-700" aria-hidden="true" />
            {customer.phone}
          </a>
          {customer.email && (
            <a href={`mailto:${customer.email}`} dir="ltr" className="inline-flex min-h-11 items-center gap-2 hover:text-sky-700">
              <Mail className="size-4 text-sky-700" aria-hidden="true" />
              {customer.email}
            </a>
          )}
          {customer.city && (
            <span className="inline-flex items-center gap-2 text-ink-muted">
              <MapPin className="size-4" aria-hidden="true" />
              {customer.city}
            </span>
          )}
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        <div className="grid grid-cols-1 min-w-0 gap-5 lg:gap-6">
          <section aria-labelledby="travelers-title" className="grid grid-cols-1 gap-3">
            <div>
              <h2 id="travelers-title" className="text-lg font-bold text-navy">
                {c.travelers} <span className="font-medium text-ink-muted">({customer.travelers.length})</span>
              </h2>
              <p className="text-sm text-ink-muted">{c.travelersHelp}</p>
            </div>
            {customer.travelers.length === 0 ? (
              <Card className="p-5 text-ink-muted">{c.noTravelers}</Card>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {customer.travelers.map((traveler) => (
                  <li key={traveler.id}>
                    <Card className="flex h-full gap-3 p-4">
                      <Avatar initials={initialsOf(traveler.fullName)} />
                      <div className="min-w-0 flex-1">
                        <p dir="auto" className="break-words font-semibold text-navy">
                          {traveler.fullName}
                        </p>
                        <p className="text-sm text-ink-muted">{[traveler.relation, traveler.nationality, traveler.dateOfBirth ? fmt(c.born, { date: formatDate(traveler.dateOfBirth, locale) }) : null].filter(Boolean).join(" · ")}</p>
                        {traveler.passportNumber && (
                          <p className="mt-1 text-sm text-navy">
                            <bdi dir="ltr">{fmt(c.passportNo, { number: traveler.passportNumber })}</bdi>
                            {traveler.passportExpiry && <span className="text-ink-muted"> · {fmt(c.expires, { date: formatDate(traveler.passportExpiry, locale) })}</span>}
                          </p>
                        )}
                        <div className="mt-2">
                          <PassportBadge state={traveler.passport} labels={labels} />
                        </div>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="bookings-title" className="grid grid-cols-1 gap-3">
            <h2 id="bookings-title" className="text-lg font-bold text-navy">
              {c.bookings} <span className="font-medium text-ink-muted">({customer.bookings.length})</span>
            </h2>
            {customer.bookings.length === 0 ? (
              <Card className="p-5 text-ink-muted">{c.noBookings}</Card>
            ) : (
              <ul className="grid grid-cols-1 gap-3">
                {customer.bookings.map((booking) => (
                  <li key={booking.reference}>
                    <Card className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <Link href={`/bookings/${booking.reference}`} dir="ltr" className="font-semibold text-sky-700 hover:underline">
                            {booking.reference}
                          </Link>
                          <span className="font-semibold text-navy">{labels.services[serviceLabelKey[booking.service]]}</span>
                          <span className="text-sm text-ink-muted">{fmt(c.people, { n: booking.travelers })}</span>
                        </p>
                        <p className="mt-1 text-sm text-ink-muted">
                          {[booking.package ? textIn(booking.package, locale) : null, booking.departureDate ? formatDate(booking.departureDate, locale) : null, formatDate(dayOf(booking.requestReceivedAt), locale)].filter(Boolean).join(" · ")}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <StageBadge stage={booking.stage} labels={labels} />
                          <PaymentBadge status={booking.paymentStatus} labels={labels} />
                        </div>
                      </div>
                      <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:text-end">
                        <dt className="text-ink-muted">{c.colTotal}</dt>
                        <dd className="font-semibold text-navy">
                          <Birr santim={booking.totalSantim} locale={locale} />
                        </dd>
                        <dt className="text-ink-muted">{c.colPaid}</dt>
                        <dd className="font-semibold text-navy">
                          <Birr santim={booking.paidSantim} locale={locale} />
                        </dd>
                      </dl>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <Card className="p-5 sm:p-6 lg:sticky lg:top-6">
          <h2 className="mb-4 text-lg font-bold text-navy">{c.profile}</h2>
          <CustomerEditor labels={labels} customer={customer} consentLine={consentLine} />
        </Card>
      </div>
    </div>
  );
}
