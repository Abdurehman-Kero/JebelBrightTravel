import type { ReactNode } from "react";
import { Banknote, Send } from "lucide-react";
import { balance, paidPercent, stageIndex } from "@/data/core";
import type { Booking, Method } from "@/data/types";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { Card, Money } from "@/components/ui/primitives";
import { PaymentForm, SendPriceForm } from "./ActionPanels";
import type { BookingLabels } from "./labels";

export type Panel = "price" | "payment" | "lost" | null;

type Props = {
  booking: Booking;
  labels: BookingLabels;
  locale: Locale;
  panel: Panel;
  onPanel: (panel: Panel) => void;
  onSendPrice: (amount: number, validDays: number) => void;
  onPayment: (amount: number, method: Method) => void;
  className?: string;
};

/** The quote, what has been paid and what is left (internal: prices never appear on the website), with the two money actions. */
export function MoneyPanel({ booking, labels, locale, panel, onPanel, onSendPrice, onPayment, className = "" }: Props) {
  const m = labels.booking.money;
  const percent = paidPercent(booking);
  const left = balance(booking);
  const canSend = booking.stage === "request" || booking.stage === "priced";
  const canPay = stageIndex(booking.stage) >= stageIndex("accepted") && left > 0;
  const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-semibold transition-colors";

  const row = (label: string, value: ReactNode, strong = false) => (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ink-muted">{label}</dt>
      <dd className={strong ? "text-lg font-bold text-navy" : "font-semibold text-navy"}>{value}</dd>
    </div>
  );

  return (
    <Card id="price" className={`p-4 sm:p-6 ${className}`}>
      <h2 className="text-lg font-bold text-navy">{m.title}</h2>
      <dl className="mt-4 grid gap-2.5">
        {row(m.quote, booking.quote !== null ? <Money amount={booking.quote} locale={locale} /> : <span className="font-medium text-ink-muted">{m.notSent}</span>)}
        {row(m.paid, <Money amount={booking.paid} locale={locale} />)}
        {row(m.balance, <Money amount={left} locale={locale} />, true)}
        {booking.dueBy && left > 0 && row(m.dueBy, formatDate(booking.dueBy, locale))}
      </dl>

      {booking.quote !== null && (
        <div className="mt-4">
          <div role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={fmt(m.percent, { n: percent })} className="h-2 overflow-hidden rounded-full bg-surface">
            <div className="h-full rounded-full bg-sky" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-1.5 text-sm text-ink-muted">{fmt(m.percent, { n: percent })}</p>
        </div>
      )}
      {booking.stage === "priced" && booking.priceValidUntil && (
        <p className="mt-3 text-sm font-semibold text-warning">{fmt(m.validUntil, { date: formatDate(booking.priceValidUntil, locale) })}</p>
      )}

      {(canSend || canPay) && (
        <div className="mt-5 flex flex-wrap gap-2">
          {canSend && (
            <button type="button" id="open-price" aria-expanded={panel === "price"} onClick={() => onPanel(panel === "price" ? null : "price")} className={`${button} bg-navy text-white hover:bg-navy-800`}>
              <Send className="size-4.5" aria-hidden="true" />
              {m.sendPrice}
            </button>
          )}
          {canPay && (
            <button type="button" id="open-payment" aria-expanded={panel === "payment"} onClick={() => onPanel(panel === "payment" ? null : "payment")} className={`${button} bg-white text-navy ring-1 ring-line hover:ring-sky`}>
              <Banknote className="size-4.5" aria-hidden="true" />
              {m.recordPayment}
            </button>
          )}
        </div>
      )}

      {panel === "price" && canSend && <SendPriceForm booking={booking} labels={labels} locale={locale} onSubmit={onSendPrice} onCancel={() => onPanel(null)} />}
      {panel === "payment" && canPay && <PaymentForm booking={booking} labels={labels} onSubmit={onPayment} onCancel={() => onPanel(null)} />}

      <p className="mt-5 text-xs text-ink-muted">{m.internal}</p>
    </Card>
  );
}
