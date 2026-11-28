import { useState, type FormEvent, type ReactNode } from "react";
import { balance } from "@/data/core";
import type { Booking, LostReason, Method } from "@/data/types";
import type { Locale } from "@/i18n/config";
import { fmt, formatNumber, isolate } from "@/i18n/format";
import { Field, fieldClass } from "@/components/ui/Field";
import type { BookingLabels } from "./labels";

const input = `${fieldClass} h-11`;
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800";
const plain = "inline-flex min-h-11 items-center justify-center rounded-xl px-4 font-semibold text-navy hover:bg-surface";

/** Reads a typed amount such as "185,000" or "185000" as a whole number of birr (0 when it is not a number). */
const toAmount = (text: string): number => Number(text.replace(/[^\d]/g, "")) || 0;

function Panel({ title, children, tone = "info" }: { title: string; children: ReactNode; tone?: "info" | "danger" }) {
  return (
    <div className={`mt-4 rounded-2xl p-4 ring-1 ${tone === "danger" ? "bg-danger-50 ring-danger/25" : "bg-sky-50 ring-sky-100"}`}>
      <h3 className="font-bold text-navy">{title}</h3>
      <div className="mt-3 grid gap-4">{children}</div>
    </div>
  );
}

/**
 * Send the price: pre-filled from the price list, adjustable, with a reason required when it differs, and how long it
 * stays valid (docs/plan/04-staff-portal.md, "send the price").
 */
export function SendPriceForm({ booking, labels, locale, onSubmit, onCancel }: { booking: Booking; labels: BookingLabels; locale: Locale; onSubmit: (amount: number, validDays: number) => void; onCancel: () => void }) {
  const t = labels.booking.sendPrice;
  const [amount, setAmount] = useState(String(booking.quote ?? booking.listPrice));
  const [reason, setReason] = useState("");
  const [days, setDays] = useState("2");
  const [errors, setErrors] = useState<{ amount?: string; reason?: string }>({});
  const value = toAmount(amount);
  const changed = value > 0 && value !== booking.listPrice;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: { amount?: string; reason?: string } = {};
    if (!value) next.amount = t.errors.amount;
    if (changed && !reason.trim()) next.reason = t.errors.reason;
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      document.getElementById(`sp-${first}`)?.focus();
      return;
    }
    onSubmit(value, Number(days));
  };

  return (
    <form noValidate onSubmit={submit}>
      <Panel title={t.title}>
        <p className="text-sm text-ink-muted">{fmt(t.listPrice, { amount: isolate(`${formatNumber(booking.listPrice, locale)} ETB`, locale) })}</p>
        <Field id="sp-amount" label={t.amount} error={errors.amount}>
          <input id="sp-amount" type="text" inputMode="numeric" dir="ltr" value={amount} onChange={(e) => { setAmount(e.target.value); setErrors((x) => ({ ...x, amount: undefined })); }} aria-invalid={errors.amount ? true : undefined} aria-describedby={errors.amount ? "sp-amount-error" : undefined} className={`${input} text-start`} />
        </Field>
        {changed && (
          <Field id="sp-reason" label={t.reason} help={t.reasonHelp} error={errors.reason}>
            <textarea id="sp-reason" rows={2} value={reason} onChange={(e) => { setReason(e.target.value); setErrors((x) => ({ ...x, reason: undefined })); }} aria-invalid={errors.reason ? true : undefined} aria-describedby={errors.reason ? "sp-reason-error" : "sp-reason-help"} className={`${fieldClass} py-2.5`} />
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
          <button type="submit" className={primary}>{t.send}</button>
          <button type="button" onClick={onCancel} className={plain}>{labels.common.cancel}</button>
        </div>
      </Panel>
    </form>
  );
}

/** Record a payment: the amount (the balance by default) and how it was paid. */
export function PaymentForm({ booking, labels, onSubmit, onCancel }: { booking: Booking; labels: BookingLabels; onSubmit: (amount: number, method: Method) => void; onCancel: () => void }) {
  const t = labels.booking.payment;
  const due = balance(booking);
  const [amount, setAmount] = useState(due > 0 ? String(due) : "");
  const [method, setMethod] = useState<Method>("bank");
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = toAmount(amount);
    if (!value) {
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
          <input id="pay-amount" type="text" inputMode="numeric" dir="ltr" value={amount} onChange={(e) => { setAmount(e.target.value); setError(undefined); }} aria-invalid={error ? true : undefined} aria-describedby={error ? "pay-amount-error" : undefined} className={`${input} text-start`} />
        </Field>
        <Field id="pay-method" label={t.method}>
          <select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value as Method)} className={input}>
            {(Object.keys(t.methods) as Method[]).map((m) => (
              <option key={m} value={m}>{t.methods[m]}</option>
            ))}
          </select>
        </Field>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={primary}>{t.save}</button>
          <button type="button" onClick={onCancel} className={plain}>{labels.common.cancel}</button>
        </div>
      </Panel>
    </form>
  );
}

/** Mark as lost: a reason is required (the owner reviews lost requests by reason). */
export function LostForm({ labels, onSubmit, onCancel }: { labels: BookingLabels; onSubmit: (reason: LostReason) => void; onCancel: () => void }) {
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
      <Panel title={t.title} tone="danger">
        <Field id="lost-reason" label={t.reason} error={error}>
          <select id="lost-reason" value={reason} onChange={(e) => { setReason(e.target.value as LostReason | ""); setError(undefined); }} aria-invalid={error ? true : undefined} aria-describedby={error ? "lost-reason-error" : undefined} className={input}>
            <option value="">{t.choose}</option>
            {(Object.keys(t.reasons) as LostReason[]).map((r) => (
              <option key={r} value={r}>{t.reasons[r]}</option>
            ))}
          </select>
        </Field>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-danger px-5 font-semibold text-white hover:opacity-90">{t.confirm}</button>
          <button type="button" onClick={onCancel} className={plain}>{labels.common.cancel}</button>
        </div>
      </Panel>
    </form>
  );
}
