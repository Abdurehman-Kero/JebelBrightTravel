"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LoaderCircle, Plus } from "lucide-react";
import { officeErrorMessage, requestJson } from "@/components/auth/api";
import type { ContactLanguage, ContactSource, DbService, OfficeLabels } from "@/components/office/types";
import { Field, fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { serviceLabelKey } from "@/components/website/types";
import type { Dictionary } from "@/i18n/dictionaries/en";

const services = ["umrah", "hajj", "flight", "visa", "tour", "hotel", "transport"] as const satisfies readonly DbService[];
const sources = ["office", "phone", "whatsapp", "telegram", "referral"] as const satisfies readonly ContactSource[];
const languages = ["en", "om", "am", "ar", "so", "ti"] as const satisfies readonly ContactLanguage[];

type Errors = Partial<Record<"name" | "phone" | "summary", string>>;

export type NewBookingLabels = Pick<Dictionary, "newBooking" | "services" | "office"> & { auth: Pick<Dictionary["auth"], "errors"> };

/** Makes a booking for a customer who calls or walks in: it starts as a request that is the person's own, then opens its page. */
export function NewBookingForm({ t, defaultLanguage }: { t: NewBookingLabels; defaultLanguage: ContactLanguage }) {
  const n = t.newBooking;
  const labels: OfficeLabels = t;
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState<DbService>("umrah");
  const [summary, setSummary] = useState("");
  const [source, setSource] = useState<ContactSource>("office");
  const [language, setLanguage] = useState<ContactLanguage>(defaultLanguage);
  const [travelers, setTravelers] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  const control = `${fieldClass} h-11`;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const next: Errors = {};
    if (!name.trim()) next.name = n.errorName;
    if (phone.replace(/\D/g, "").length < 9) next.phone = n.errorPhone;
    if (!summary.trim()) next.summary = n.errorSummary;
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      document.getElementById(`nb-${first}`)?.focus();
      return;
    }
    setBusy(true);
    setProblem(undefined);
    const people = travelers
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const result = await requestJson<{ reference: string }>("POST", "/api/staff/bookings", { name: name.trim(), phone: phone.trim(), service, summary: summary.trim(), source, language, travelers: people });
    setBusy(false);
    if (result.kind !== "ok") return setProblem(officeErrorMessage(result, labels));
    router.push(`/bookings/${result.data.reference}`);
  }

  return (
    <form noValidate onSubmit={submit} className="max-w-2xl">
      <Card className="grid grid-cols-1 gap-5 p-4 sm:p-6">
        <Field id="nb-name" label={n.name} error={errors.name}>
          <input id="nb-name" dir="auto" autoComplete="off" value={name} onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })); }} aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? "nb-name-error" : undefined} className={control} />
        </Field>
        <Field id="nb-phone" label={n.phone} help={n.phoneHelp} error={errors.phone}>
          <input id="nb-phone" type="tel" dir="ltr" inputMode="tel" autoComplete="off" value={phone} onChange={(e) => { setPhone(e.target.value); setErrors((x) => ({ ...x, phone: undefined })); }} aria-invalid={errors.phone ? true : undefined} aria-describedby={errors.phone ? "nb-phone-error" : "nb-phone-help"} className={`${control} text-start`} />
        </Field>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field id="nb-service" label={n.service}>
            <select id="nb-service" value={service} onChange={(e) => setService(e.target.value as DbService)} className={control}>
              {services.map((s) => (
                <option key={s} value={s}>
                  {t.services[serviceLabelKey[s]]}
                </option>
              ))}
            </select>
          </Field>
          <Field id="nb-source" label={n.source}>
            <select id="nb-source" value={source} onChange={(e) => setSource(e.target.value as ContactSource)} className={control}>
              {sources.map((s) => (
                <option key={s} value={s}>
                  {t.office.sources[s]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field id="nb-summary" label={n.summary} help={n.summaryHelp} error={errors.summary}>
          <textarea id="nb-summary" rows={3} dir="auto" value={summary} onChange={(e) => { setSummary(e.target.value); setErrors((x) => ({ ...x, summary: undefined })); }} aria-invalid={errors.summary ? true : undefined} aria-describedby={errors.summary ? "nb-summary-error" : "nb-summary-help"} className={`${fieldClass} py-2.5`} />
        </Field>
        <Field id="nb-language" label={n.language}>
          <select id="nb-language" value={language} onChange={(e) => setLanguage(e.target.value as ContactLanguage)} className={`${control} sm:max-w-xs`}>
            {languages.map((l) => (
              <option key={l} value={l}>
                {t.office.languages[l]}
              </option>
            ))}
          </select>
        </Field>
        <Field id="nb-travelers" label={n.travelers} help={n.optional}>
          <textarea id="nb-travelers" rows={4} dir="auto" value={travelers} onChange={(e) => setTravelers(e.target.value)} aria-describedby="nb-travelers-help" className={`${fieldClass} py-2.5`} />
        </Field>

        {problem && (
          <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
            {problem}
          </p>
        )}
        <div>
          <button type="submit" disabled={busy} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-navy px-6 font-semibold text-white hover:bg-navy-800 disabled:opacity-60">
            {busy ? <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> : <Plus className="size-5" aria-hidden="true" />}
            {n.create}
          </button>
        </div>
      </Card>
    </form>
  );
}
