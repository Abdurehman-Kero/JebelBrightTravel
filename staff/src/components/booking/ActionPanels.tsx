import { useState, type FormEvent, type ReactNode } from "react";
import { reasonText, lostReasons } from "@/components/bookings/reasons";
import type { BookingDetail, LostReason } from "@/components/bookings/types";
import { formatSantim } from "@/components/office/format";
import { fmt, isolate } from "@/i18n/format";
import { parseBirr } from "@/components/office/RecordPaymentForm";
import type { PaymentMethod } from "@/components/office/types";
import { Field, fieldClass } from "@/components/ui/Field";
import type { Locale } from "@/i18n/config";
import type { BookingLabels } from "./labels";

const input = `${fieldClass} h-11`;
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800 disabled:opacity-60";
const plain = "inline-flex min-h-11 items-center justify-center rounded-xl px-4 font-semibold text-navy hover:bg-surface";

function Panel({ title, children, tone = "info" }: { title: string; children: ReactNode; tone?: "info" | "danger" }) {
  return (
    <div className={`mt-4 rounded-2xl p-4 ring-1 ${tone === "danger" ? "bg-danger-50 ring-danger/25" : "bg-sky-50 ring-sky-100"}`}>
      <h3 className="font-bold text-navy">{title}</h3>
      <div className="mt-3 grid grid-cols-1 gap-4">{children}</div>
    </div>
  );
}

type Busy = { busy: boolean };

/** Send the price (or a new one): how much, and how long it stays valid. */
export function SendPriceForm({ booking, labels, locale, busy, onSubmit, onCancel }: { booking: BookingDetail; labels: BookingLabels; locale: Locale; onSubmit: (amountBirr: number, validDays: number, reason: string | undefined) => void; onCancel: () => void } & Busy) {
  const t = labels.booking.sendPrice;
  const listed = booking.priceList?.totalSantim ?? null;
  // The price list pre-fills the price when it can price the booking; otherwise the last price sent.
  const start = listed ?? booking.money.quote?.totalSantim ?? null;
  const [amount, setAmount] = useState(start === null ? "" : formatSantim(start, "en").replace(/,/g, ""));
  const [days, setDays] = useState("2");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<{ amount?: string; reason?: string }>({});
  const value = parseBirr(amount);
  // A price that is not the list price needs a reason (the owner reviews them).
  const differs = listed !== null && value !== null && Math.round(value * 100) !== listed;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: { amount?: string; reason?: string } = {};
    if (value === null) next.amount = t.errors.amount;
    if (differs && reason.trim().length < 3) next.reason = t.errors.reason;
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first || value === null) {
      document.getElementById(`sp-${first}`)?.focus();
      return;
    }
    onSubmit(value, Number(days), differs ? reason.trim() : undefined);
  };

  return (
    <form noValidate onSubmit={submit}>
      <Panel title={t.title}>
        {listed !== null && <p className="text-sm text-ink-muted">{fmt(t.listPrice, { amount: isolate(`${formatSantim(listed, locale)} ETB`, locale) })}</p>}
        {booking.money.quote && <p className="text-sm text-ink-muted">{labels.booking.money.quote}: {formatSantim(booking.money.quote.totalSantim, locale)} ETB</p>}
        <Field id="sp-amount" label={t.amount} error={errors.amount}>
          <input id="sp-amount" type="text" inputMode="decimal" dir="ltr" value={amount} onChange={(e) => { setAmount(e.target.value); setErrors((x) => ({ ...x, amount: undefined })); }} aria-invalid={errors.amount ? true : undefined} aria-describedby={errors.amount ? "sp-amount-error" : undefined} className={`${input} text-start`} />
        </Field>
        {differs && (
          <Field id="sp-reason" label={t.reason} help={t.reasonHelp} error={errors.reason}>
            <textarea id="sp-reason" rows={2} dir="auto" value={reason} onChange={(e) => { setReason(e.target.value); setErrors((x) => ({ ...x, reason: undefined })); }} aria-invalid={errors.reason ? true : undefined} aria-describedby={errors.reason ? "sp-reason-error" : "sp-reason-help"} className={`${fieldClass} py-2.5`} />
          </Field>
        )}
        <Field id="sp-days" label={t.validFor}>
          <select id="sp-days" value={days} onChange={(e) => setDays(e.target.value)} className={input}>
            <option value="1">{t.valid.d1}</option>
            <option value="2">{t.valid.d2}</option>
            <option value="3">{t.valid.d3}</option>
          </select>
        </Field>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={primary}>{t.send}</button>
          <button type="button" onClick={onCancel} className={plain}>{labels.common.cancel}</button>
        </div>
      </Panel>
    </form>
  );
}

/** The customer said yes to the price; the deposit that was agreed may be written down. */
export function AcceptForm({ labels, busy, onSubmit, onCancel }: { labels: BookingLabels; onSubmit: (depositBirr: number | undefined) => void; onCancel: () => void } & Busy) {
  const t = labels.booking.accept;
  const [deposit, setDeposit] = useState("");
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (deposit.trim() === "") return onSubmit(undefined);
    const value = parseBirr(deposit);
    if (value === null) {
      setError(labels.office.errors.amount);
      document.getElementById("ac-deposit")?.focus();
      return;
    }
    onSubmit(value);
  };

  return (
    <form noValidate onSubmit={submit}>
      <Panel title={t.title}>
        <Field id="ac-deposit" label={t.deposit} help={t.help} error={error}>
          <input id="ac-deposit" type="text" inputMode="decimal" dir="ltr" value={deposit} onChange={(e) => { setDeposit(e.target.value); setError(undefined); }} aria-invalid={error ? true : undefined} aria-describedby={error ? "ac-deposit-error" : "ac-deposit-help"} className={`${input} text-start`} />
        </Field>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={primary}>{t.confirm}</button>
          <button type="button" onClick={onCancel} className={plain}>{labels.common.cancel}</button>
        </div>
      </Panel>
    </form>
  );
}

const methods = ["bank_transfer", "mobile_money", "cash"] as const satisfies readonly PaymentMethod[];

/** Record a payment (it waits for someone else to verify it): the amount (what is still due by default) and how it was paid. */
export function PaymentForm({ dueSantim, labels, busy, onSubmit, onCancel }: { dueSantim: number; labels: BookingLabels; onSubmit: (amountBirr: number, method: PaymentMethod) => void; onCancel: () => void } & Busy) {
  const t = labels.booking.payment;
  const [amount, setAmount] = useState(dueSantim > 0 ? formatSantim(dueSantim, "en").replace(/,/g, "") : "");
  const [method, setMethod] = useState<PaymentMethod>("bank_transfer");
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = parseBirr(amount);
    if (value === null) {
      setError(t.errors.amount);
      document.getElementById("pay-amount")?.focus();
      return;
    }
    onSubmit(value, method);
  };

  return (
    <form noValidate onSubmit={submit}>
      <Panel title={t.title}>
        <Field id="pay-amount" label={t.amount} error={error}>
          <input id="pay-amount" type="text" inputMode="decimal" dir="ltr" value={amount} onChange={(e) => { setAmount(e.target.value); setError(undefined); }} aria-invalid={error ? true : undefined} aria-describedby={error ? "pay-amount-error" : undefined} className={`${input} text-start`} />
        </Field>
        <Field id="pay-method" label={t.method}>
          <select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className={input}>
            {methods.map((m) => (
              <option key={m} value={m}>{labels.office.methods[m]}</option>
            ))}
          </select>
        </Field>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={primary}>{t.save}</button>
          <button type="button" onClick={onCancel} className={plain}>{labels.common.cancel}</button>
        </div>
      </Panel>
    </form>
  );
}

/** Mark as lost (a request) or cancel (a booked trip): a reason is required (the owner reviews them by reason). */
export function LostForm({ cancelling, labels, busy, onSubmit, onCancel }: { cancelling: boolean; labels: BookingLabels; onSubmit: (reason: LostReason) => void; onCancel: () => void } & Busy) {
  const t = labels.booking.lost;
  const [reason, setReason] = useState<LostReason | "">("");
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!reason) {
      setError(t.required);
      document.getElementById("lost-reason")?.focus();
      return;
    }
    onSubmit(reason);
  };

  return (
    <form noValidate onSubmit={submit}>
      <Panel title={cancelling ? t.cancelTitle : t.title} tone="danger">
        <Field id="lost-reason" label={t.reason} error={error}>
          <select id="lost-reason" value={reason} onChange={(e) => { setReason(e.target.value as LostReason | ""); setError(undefined); }} aria-invalid={error ? true : undefined} aria-describedby={error ? "lost-reason-error" : undefined} className={input}>
            <option value="">{t.choose}</option>
            {lostReasons.map((r) => (
              <option key={r} value={r}>{reasonText(labels.office.reports, r)}</option>
            ))}
          </select>
        </Field>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-danger px-5 font-semibold text-white hover:opacity-90 disabled:opacity-60">{cancelling ? t.cancelAction : t.confirm}</button>
          <button type="button" onClick={onCancel} className={plain}>{labels.common.cancel}</button>
        </div>
      </Panel>
    </form>
  );
}
