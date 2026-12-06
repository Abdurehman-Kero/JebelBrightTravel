"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { officeErrorMessage, requestJson } from "@/components/auth/api";
import { buttonOutline, buttonPrimary, buttonQuiet } from "@/components/staff/styles";
import { Field, fieldClass } from "@/components/ui/Field";
import { FormWindow, windowFooter } from "@/components/ui/FormWindow";
import type { ContactLanguage, CustomerDetail, OfficeLabels } from "./types";

type Values = { name: string; email: string; language: ContactLanguage; city: string; notes: string };
const fromCustomer = (customer: CustomerDetail): Values => ({ name: customer.name, email: customer.email ?? "", language: customer.language, city: customer.city ?? "", notes: customer.notes ?? "" });

type Props = { labels: OfficeLabels; customer: CustomerDetail };

/** The profile as a form in a window: staff correct the name, email, language, city and the private notes. The phone number is shown, not edited. */
function CustomerEditor({ labels, customer, onClose }: Props & { onClose: () => void }) {
  const c = labels.office.customers;
  const common = labels.office.common;
  const router = useRouter();
  const [values, setValues] = useState<Values>(() => fromCustomer(customer));
  const [busy, setBusy] = useState(false);
  const [nameProblem, setNameProblem] = useState<string>();
  const [error, setError] = useState<string>();
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError(undefined);
    const missing = values.name.trim() === "" ? labels.office.errors.name : undefined;
    setNameProblem(missing);
    if (missing) return;
    const before = fromCustomer(customer);
    if ((Object.keys(values) as (keyof Values)[]).every((key) => values[key] === before[key])) return onClose();
    setBusy(true);
    const result = await requestJson<CustomerDetail>("PATCH", `/api/staff/customers/${customer.id}`, values);
    setBusy(false);
    if (result.kind !== "ok") return setError(officeErrorMessage(result, labels));
    onClose();
    router.refresh();
  }

  return (
    <FormWindow title={c.profile} help={customer.name} closeLabel={common.cancel} busy={busy} onClose={onClose}>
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
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
        <div className={`grid grid-cols-1 gap-3 ${windowFooter}`}>
          {error && (
            <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className={buttonPrimary}>
              {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
              {busy ? common.saving : common.save}
            </button>
            <button type="button" onClick={onClose} disabled={busy} className={buttonQuiet}>
              {common.cancel}
            </button>
          </div>
        </div>
      </form>
    </FormWindow>
  );
}

/** What the office keeps about a customer, with the button that opens it for changes. */
export function CustomerProfile({ labels, customer, consentLine }: Props & { consentLine: string }) {
  const c = labels.office.customers;
  const [editing, setEditing] = useState(false);
  const rows = [
    { label: c.fieldLanguage, value: labels.office.languages[customer.language] },
    { label: c.fieldNotes, value: customer.notes },
    { label: c.source, value: labels.office.sources[customer.source] },
  ];
  return (
    <div className="grid grid-cols-1 justify-items-start gap-4">
      <dl className="grid grid-cols-1 gap-3">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0">
            <dt className="text-sm text-ink-muted">{row.label}</dt>
            <dd className="whitespace-pre-line break-words font-semibold text-navy">
              <bdi>{row.value || "-"}</bdi>
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-ink-muted">{consentLine}</p>
      <button type="button" aria-haspopup="dialog" onClick={() => setEditing(true)} className={buttonOutline}>
        <Pencil className="size-4" aria-hidden="true" />
        {labels.office.common.edit}
      </button>
      {editing && <CustomerEditor labels={labels} customer={customer} onClose={() => setEditing(false)} />}
    </div>
  );
}
