"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ChevronDown, LoaderCircle } from "lucide-react";
import { officeErrorMessage, requestJson } from "@/components/auth/api";
import { buttonPrimary } from "@/components/staff/styles";
import { Field, fieldClass } from "@/components/ui/Field";
import type { OfficeLabels, PaymentMethod } from "./types";

const REFERENCE = /^JB-\d{2}-\d{6}$/i;

/** The amount a person typed ("18500", "1,234.50") in birr, or null when it is not money (zero, negative, more than two decimals, words). */
export function parseBirr(text: string): number | null {
  const clean = text.trim().replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const value = Number(clean);
  return value > 0 && value <= 100_000_000 ? value : null;
}

/**
 * Record a payment: a cash receipt, or a transfer a customer told you about. It is saved as "to verify" and someone else checks it
 * before it counts on the booking. Closed like a drawer (a plain `<details>`) so the queue below stays the first thing on the screen.
 */
export function RecordPaymentForm({ labels }: { labels: OfficeLabels }) {
  const p = labels.office.payments;
  const router = useRouter();
  const blank = { reference: "", amount: "", method: "cash" as PaymentMethod, channel: "", payer: "", transaction: "" };
  const [values, setValues] = useState(blank);
  const [problems, setProblems] = useState<{ reference?: string; amount?: string }>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const set = (key: keyof typeof blank, value: string) => setValues((current) => ({ ...current, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const next = { reference: REFERENCE.test(values.reference.trim()) ? undefined : labels.office.errors.reference, amount: parseBirr(values.amount) === null ? labels.office.errors.amount : undefined };
    setProblems(next);
    setMessage(undefined);
    if (next.reference || next.amount) return;
    setBusy(true);
    const result = await requestJson("POST", "/api/staff/payments", { reference: values.reference.trim(), amountBirr: parseBirr(values.amount), method: values.method, channel: values.channel, payerName: values.payer, transactionRef: values.transaction });
    setBusy(false);
    if (result.kind !== "ok") return setMessage({ ok: false, text: officeErrorMessage(result, labels) });
    setValues(blank);
    setMessage({ ok: true, text: p.recorded });
    router.refresh();
  }

  return (
    <details className="group rounded-2xl bg-white shadow-card ring-1 ring-line">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-lg font-bold text-navy">{p.record}</span>
          <span className="block text-sm text-ink-muted">{p.recordHelp}</span>
        </span>
        <ChevronDown className="size-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5 border-t border-line p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Field id="pay-reference" label={p.fieldReference} error={problems.reference}>
            <input id="pay-reference" dir="ltr" autoCapitalize="characters" placeholder="JB-26-483920" value={values.reference} onChange={(event) => set("reference", event.target.value)} aria-invalid={problems.reference ? true : undefined} className={`${fieldClass} h-12 text-start`} />
          </Field>
          <Field id="pay-amount" label={p.fieldAmount} error={problems.amount}>
            <input id="pay-amount" dir="ltr" inputMode="decimal" value={values.amount} onChange={(event) => set("amount", event.target.value)} aria-invalid={problems.amount ? true : undefined} className={`${fieldClass} h-12 text-start`} />
          </Field>
          <Field id="pay-method" label={p.fieldMethod}>
            <select id="pay-method" value={values.method} onChange={(event) => set("method", event.target.value)} className={`${fieldClass} h-12`}>
              {(Object.keys(labels.office.methods) as PaymentMethod[]).map((key) => (
                <option key={key} value={key}>
                  {labels.office.methods[key]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Field id="pay-channel" label={p.fieldChannel}>
            <input id="pay-channel" dir="auto" value={values.channel} onChange={(event) => set("channel", event.target.value)} className={`${fieldClass} h-12`} />
          </Field>
          <Field id="pay-payer" label={p.fieldPayer}>
            <input id="pay-payer" dir="auto" value={values.payer} onChange={(event) => set("payer", event.target.value)} className={`${fieldClass} h-12`} />
          </Field>
          <Field id="pay-transaction" label={p.fieldTransaction}>
            <input id="pay-transaction" dir="ltr" value={values.transaction} onChange={(event) => set("transaction", event.target.value)} className={`${fieldClass} h-12 text-start`} />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy} className={buttonPrimary}>
            {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
            {p.submit}
          </button>
          {message && (
            <p role={message.ok ? "status" : "alert"} className={`text-sm font-medium ${message.ok ? "text-success" : "text-danger"}`}>
              {message.text}
            </p>
          )}
        </div>
      </form>
    </details>
  );
}
