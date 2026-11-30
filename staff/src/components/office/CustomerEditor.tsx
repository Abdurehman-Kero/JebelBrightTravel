"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { officeErrorMessage, requestJson } from "@/components/auth/api";
import { buttonPrimary } from "@/components/staff/styles";
import { Field, fieldClass } from "@/components/ui/Field";
import type { ContactLanguage, CustomerDetail, OfficeLabels } from "./types";

type Values = { name: string; email: string; language: ContactLanguage; city: string; notes: string };
const fromCustomer = (customer: CustomerDetail): Values => ({ name: customer.name, email: customer.email ?? "", language: customer.language, city: customer.city ?? "", notes: customer.notes ?? "" });

/** The customer's profile as a form: staff correct the name, email, language, city and the private notes. The phone number is shown, not edited. */
export function CustomerEditor({ labels, customer, consentLine }: { labels: OfficeLabels; customer: CustomerDetail; consentLine: string }) {
  const c = labels.office.customers;
  const common = labels.office.common;
  const [saved, setSaved] = useState<Values>(() => fromCustomer(customer));
  const [values, setValues] = useState<Values>(saved);
  const [busy, setBusy] = useState(false);
  const [nameProblem, setNameProblem] = useState<string>();
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));
  const changed = (Object.keys(values) as (keyof Values)[]).some((key) => values[key] !== saved[key]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setMessage(undefined);
    const missing = values.name.trim() === "" ? labels.office.errors.name : undefined;
    setNameProblem(missing);
    if (missing) return;
    setBusy(true);
    const result = await requestJson<CustomerDetail>("PATCH", `/api/staff/customers/${customer.id}`, { name: values.name, email: values.email, language: values.language, city: values.city, notes: values.notes });
    setBusy(false);
    if (result.kind !== "ok") return setMessage({ ok: false, text: officeErrorMessage(result, labels) });
    const next = fromCustomer(result.data);
    setSaved(next);
    setValues(next);
    setMessage({ ok: true, text: common.saved });
  }

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
      <Field id="customer-name" label={c.fieldName} error={nameProblem}>
        <input id="customer-name" dir="auto" value={values.name} onChange={(event) => set("name", event.target.value)} aria-invalid={nameProblem ? true : undefined} className={`${fieldClass} h-12`} />
      </Field>
      <Field id="customer-phone" label={c.fieldPhone} help={c.phoneHelp}>
        <input id="customer-phone" dir="ltr" value={customer.phone} readOnly className={`${fieldClass} h-12 bg-surface text-start`} />
      </Field>
      <Field id="customer-email" label={c.fieldEmail}>
        <input id="customer-email" type="email" dir="ltr" autoCapitalize="none" value={values.email} onChange={(event) => set("email", event.target.value)} className={`${fieldClass} h-12 text-start`} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Field id="customer-language" label={c.fieldLanguage}>
          <select id="customer-language" value={values.language} onChange={(event) => set("language", event.target.value as ContactLanguage)} className={`${fieldClass} h-12`}>
            {(Object.keys(labels.office.languages) as ContactLanguage[]).map((key) => (
              <option key={key} value={key}>
                {labels.office.languages[key]}
              </option>
            ))}
          </select>
        </Field>
        <Field id="customer-city" label={c.fieldCity}>
          <input id="customer-city" dir="auto" value={values.city} onChange={(event) => set("city", event.target.value)} className={`${fieldClass} h-12`} />
        </Field>
      </div>
      <Field id="customer-notes" label={c.fieldNotes} help={c.notesHelp}>
        <textarea id="customer-notes" rows={5} dir="auto" value={values.notes} onChange={(event) => set("notes", event.target.value)} className={`${fieldClass} py-2.5`} />
      </Field>
      <p className="text-sm text-ink-muted">
        {c.source}: {labels.office.sources[customer.source]}
        <br />
        {consentLine}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy || !changed} className={buttonPrimary}>
          {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
          {busy ? common.saving : common.save}
        </button>
        {message && (
          <p role={message.ok ? "status" : "alert"} className={`text-sm font-medium ${message.ok ? "text-success" : "text-danger"}`}>
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}
