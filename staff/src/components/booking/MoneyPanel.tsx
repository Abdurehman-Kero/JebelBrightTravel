import type { ReactNode } from "react";
import { Banknote, BadgeCheck, CircleX, Hourglass, Send } from "lucide-react";
import type { BookingDetail, DepartureOption } from "@/components/bookings/types";
import { Birr } from "@/components/office/Birr";
import { formatSantim, percent, textIn } from "@/components/office/format";
import type { PaymentMethod } from "@/components/office/types";
import { Chip } from "@/components/ui/Chip";
import { Field, fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate, isolate } from "@/i18n/format";
import { AcceptForm, PaymentForm, SendPriceForm } from "./ActionPanels";
import type { BookingLabels } from "./labels";

export type Panel = "price" | "accept" | "payment" | "lost" | null;

type Props = {
  booking: BookingDetail;
  labels: BookingLabels;
  locale: Locale;
  panel: Panel;
  busy: boolean;
  /** Why the last try in an open form was not saved. */
  problem?: string;
  /** Whether this person may record payments (the Payments area: the CEO, and staff the CEO gave it to). */
  canRecordPayments: boolean;
  onPanel: (panel: Panel) => void;
  /** The departures the booking could be for (null: this service has none to choose, or the booking is closed). */
  departures: DepartureOption[] | null;
  onDeparture: (departureId: string | null) => void;
  onSendPrice: (amountBirr: number, validDays: number, reason: string | undefined) => void;
  onAccept: (depositBirr: number | undefined) => void;
  onPayment: (amountBirr: number, method: PaymentMethod) => void;
  className?: string;
};

const bookedStages = ["pending_payment", "confirmed", "in_progress", "ready_to_travel", "traveling"];

/** The quote, what has been paid and what is left (internal: prices never appear on the website), the payments, and the money actions. */
export function MoneyPanel({ booking, labels, locale, panel, busy, problem, canRecordPayments, departures, onDeparture, onPanel, onSendPrice, onAccept, onPayment, className = "" }: Props) {
  const m = labels.booking.money;
  const { money } = booking;
  const total = money.totalSantim;
  const left = total === null ? 0 : Math.max(0, total - money.paidSantim);
  const share = total === null ? 0 : percent(money.paidSantim, total);
  const canSend = booking.stage === "new_request" || booking.stage === "price_sent";
  const canPay = canRecordPayments && bookedStages.includes(booking.stage) && left > 0;
  const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-semibold transition-colors";
  const pay = labels.office.payments;

  const row = (label: string, value: ReactNode, strong = false) => (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ink-muted">{label}</dt>
      <dd className={strong ? "text-lg font-bold text-navy" : "font-semibold text-navy"}>{value}</dd>
    </div>
  );

  return (
    <Card id="price" className={`p-4 sm:p-6 ${className}`}>
      <h2 className="text-lg font-bold text-navy">{m.title}</h2>

      {departures && (
        <div className="mt-4">
          <Field id="bk-departure" label={labels.booking.departure.title}>
            <select id="bk-departure" value={booking.departure?.id ?? ""} disabled={busy} onChange={(event) => onDeparture(event.target.value || null)} className={`${fieldClass} h-11`}>
              <option value="">{labels.booking.departure.none}</option>
              {departures.map((departure) => (
                <option key={departure.id} value={departure.id}>
                  {fmt(labels.booking.departure.option, { date: departure.date ? formatDate(departure.date, locale) : "", level: textIn(departure.level, locale), n: departure.seatsLeft })}
                </option>
              ))}
            </select>
          </Field>
          {booking.priceList && !booking.priceList.complete && <p className="mt-2 text-sm text-ink-muted">{labels.booking.departure.needRooms}</p>}
          {booking.priceList?.totalSantim != null && <p className="mt-2 text-sm font-semibold text-navy">{fmt(labels.booking.sendPrice.listPrice, { amount: isolate(`${formatSantim(booking.priceList.totalSantim, locale)} ETB`, locale) })}</p>}
        </div>
      )}

      <dl className="mt-4 grid grid-cols-1 gap-2.5">
        {row(m.quote, total !== null ? <Birr santim={total} locale={locale} /> : <span className="font-medium text-ink-muted">{m.notSent}</span>)}
        {money.depositSantim !== null && row(m.deposit, <Birr santim={money.depositSantim} locale={locale} />)}
        {row(m.paid, <Birr santim={money.paidSantim} locale={locale} />)}
        {money.waitingSantim > 0 && row(m.waiting, <Birr santim={money.waitingSantim} locale={locale} />)}
        {row(m.balance, <Birr santim={left} locale={locale} />, true)}
      </dl>

      {total !== null && total > 0 && (
        <div className="mt-4">
          <div role="progressbar" aria-valuenow={share} aria-valuemin={0} aria-valuemax={100} aria-label={fmt(m.percent, { n: share })} className="h-2 overflow-hidden rounded-full bg-surface">
            <div className="h-full rounded-full bg-sky" style={{ width: `${share}%` }} />
          </div>
          <p className="mt-1.5 text-sm text-ink-muted">{fmt(m.percent, { n: share })}</p>
        </div>
      )}
      {booking.stage === "price_sent" && money.quote && (
        <p className={`mt-3 text-sm font-semibold ${money.quote.expired ? "text-danger" : "text-warning"}`}>{fmt(m.validUntil, { date: formatDate(money.quote.validUntil.slice(0, 10), locale) })}</p>
      )}

      {(canSend || canPay) && (
        <div className="mt-5 flex flex-wrap gap-2">
          {canSend && (
            <button type="button" id="open-price" aria-haspopup="dialog" onClick={() => onPanel("price")} className={`${button} bg-navy text-white hover:bg-navy-800`}>
              <Send className="size-4.5" aria-hidden="true" />
              {m.sendPrice}
            </button>
          )}
          {canPay && (
            <button type="button" id="open-payment" aria-haspopup="dialog" onClick={() => onPanel("payment")} className={`${button} bg-white text-navy ring-1 ring-line hover:ring-sky`}>
              <Banknote className="size-4.5" aria-hidden="true" />
              {m.recordPayment}
            </button>
          )}
        </div>
      )}
      {booking.stage === "pending_payment" && !canRecordPayments && <p className="mt-4 text-sm text-ink-muted">{labels.booking.documents.confirmedBy}</p>}

      {panel === "price" && canSend && <SendPriceForm booking={booking} labels={labels} locale={locale} busy={busy} problem={problem} onSubmit={onSendPrice} onCancel={() => onPanel(null)} />}
      {panel === "accept" && booking.stage === "price_sent" && <AcceptForm labels={labels} busy={busy} problem={problem} onSubmit={onAccept} onCancel={() => onPanel(null)} />}
      {panel === "payment" && canPay && <PaymentForm dueSantim={money.depositSantim !== null && money.paidSantim < money.depositSantim ? money.depositSantim - money.paidSantim : left} labels={labels} busy={busy} problem={problem} onSubmit={onPayment} onCancel={() => onPanel(null)} />}

      {booking.payments.length > 0 && (
        <div className="mt-6 border-t border-line pt-4">
          <h3 className="text-sm font-bold text-navy">{m.payments}</h3>
          <ul className="mt-2 grid grid-cols-1 gap-2.5">
            {booking.payments.map((payment) => (
              <li key={payment.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
                <span className="font-semibold text-navy">
                  <Birr santim={payment.amountSantim} locale={locale} />
                  <span className="ms-2 font-normal text-ink-muted">{labels.office.methods[payment.method]}</span>
                </span>
                <Chip tone={payment.status === "verified" ? "success" : payment.status === "rejected" ? "danger" : "warning"} Icon={payment.status === "verified" ? BadgeCheck : payment.status === "rejected" ? CircleX : Hourglass}>
                  {payment.status === "verified" ? pay.tabVerified : payment.status === "rejected" ? pay.tabRejected : pay.tabSubmitted}
                </Chip>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-5 text-xs text-ink-muted">{m.internal}</p>
    </Card>
  );
}
