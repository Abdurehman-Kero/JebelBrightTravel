"use client";

import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, CircleCheck, LoaderCircle, Pencil, Phone } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { isValidPhone } from "./phone";
import { btn, flipRtl } from "@/components/ui/styles";

type Option = { value: string; label: string };
type T = Dictionary["request"];

type Props = {
  t: T;
  services: Option[];
  languages: Option[];
  /** Example text per service, shown as the placeholder of the details field. */
  examples: Record<string, string>;
  defaultLanguage: string;
  /** The main phone number, for "call us instead". */
  contact: { tel: string };
};

const subscribeNever = () => () => {};
/** The part of the address after "?", read after the page has loaded (the page itself stays static). */
const useQuery = () => useSyncExternalStore(subscribeNever, () => window.location.search, () => "");

const field = "h-12 w-full rounded-xl border border-line bg-white px-4 text-navy placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-sky-700 aria-[invalid=true]:border-red-600";
const label = "block text-sm font-semibold text-navy";

function Field({ id, title, help, error, children }: { id: string; title: string; help?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {title}
      </label>
      <div className="mt-1.5">{children}</div>
      {help && !error && (
        <p id={`${id}-help`} className="mt-1.5 text-sm text-ink-muted">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * The request form: a short three-step form (what you need, how to reach you, review). The last step sends the request to our own API
 * (`/api/requests`), where it becomes a request in the Staff Portal's Inbox, and shows the visitor its reference number; nothing goes through
 * WhatsApp or Telegram. The hero search bar and the service cards open this page with ?service= and ?details= filled in.
 */
export function RequestForm({ t, services, languages, examples, defaultLanguage, contact }: Props) {
  const query = useQuery();
  const params = new URLSearchParams(query);
  const fromUrl = params.get("service");
  const prefill = {
    service: services.some((s) => s.value === fromUrl) ? (fromUrl as string) : (services[0]?.value ?? ""),
    details: (params.get("details") ?? "").slice(0, 500),
  };

  const [step, setStep] = useState(1);
  // null = the visitor has not changed it yet, so the value from the address is used.
  const [service, setService] = useState<string | null>(null);
  const [details, setDetails] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [language, setLanguage] = useState(defaultLanguage);
  const [time, setTime] = useState("any");
  // How the visitor would like us to reach them: a call, WhatsApp or Telegram (the Staff Portal shows it on the request).
  const [via, setVia] = useState<"call" | "whatsapp" | "telegram">("call");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [reference, setReference] = useState("");
  const [problem, setProblem] = useState<string>();
  // A box no person sees: programs that fill every box fill it, and their request is quietly dropped by the API.
  const [trap, setTrap] = useState("");

  const serviceValue = service ?? prefill.service;
  const detailsValue = details ?? prefill.details;
  const labelOf = (list: Option[], value: string) => list.find((o) => o.value === value)?.label ?? value;
  const timeOptions: Option[] = (Object.keys(t.times) as (keyof T["times"])[]).map((k) => ({ value: k, label: t.times[k] }));

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (step === 1 && !detailsValue.trim()) e.details = t.errors.required;
    if (step === 2) {
      if (!name.trim()) e.name = t.errors.required;
      if (!isValidPhone(phone)) e.phone = t.errors.phone;
    }
    if (step === 3 && !consent) e.consent = t.errors.consent;
    return e;
  };

  const goNext = (event: FormEvent) => {
    event.preventDefault();
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(`rq-${first}`)?.focus();
      return false;
    }
    if (step < 3) setStep(step + 1);
    return true;
  };

  /** Sends the request to our own API: it becomes a request in the Staff Portal's Inbox and the visitor gets its reference number. */
  const send = async () => {
    setStatus("sending");
    setProblem(undefined);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ service: serviceValue, details: detailsValue.trim(), name: name.trim(), phone: phone.trim(), email: email.trim(), language, callTime: time, preferred: via, consent, website: trap }),
      });
      if (response.ok) {
        const data = (await response.json()) as { reference?: string };
        setReference(data.reference ?? "");
        setStatus("done");
        return;
      }
      setProblem(response.status === 429 ? t.errors.tooMany : response.status === 400 ? t.errors.invalid : t.errors.server);
    } catch {
      setProblem(t.errors.network);
    }
    setStatus("idle");
  };

  const submit = (event: FormEvent) => {
    const last = step === 3;
    if (status === "sending" || !goNext(event) || !last) return;
    void send();
  };

  const bar = (n: number) => (n < step ? "bg-sky" : n === step ? "bg-sky/60" : "bg-line");
  const invalid = (key: string) => ({ id: `rq-${key}`, "aria-invalid": errors[key] ? true : undefined, "aria-describedby": errors[key] ? `rq-${key}-error` : `rq-${key}-help` });

  const row = (title: string, value: string, goTo: number) => (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <dt className="text-sm text-ink-muted">{title}</dt>
        <dd className="mt-0.5 break-words font-semibold text-navy">{value || "—"}</dd>
      </div>
      <button type="button" onClick={() => setStep(goTo)} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-sky-700 hover:bg-sky-50">
        <Pencil className="size-3.5" aria-hidden="true" />
        {t.edit}
      </button>
    </div>
  );

  if (status === "done") {
    return (
      <div role="status" className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
        <CircleCheck className="size-12 text-success" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-bold text-navy">{t.doneTitle}</h2>
        <p className="mt-2 text-lg text-ink-muted">{t.doneText}</p>
        {reference && (
          <div className="mt-6 rounded-2xl bg-surface px-5 py-4 ring-1 ring-line">
            <p className="text-sm text-ink-muted">{t.doneReference}</p>
            <p dir="ltr" className="mt-1 text-start text-2xl font-bold tracking-wide text-navy">
              {reference}
            </p>
          </div>
        )}
        <a href={`tel:${contact.tel}`} className="mt-6 inline-flex items-center gap-2 font-semibold text-sky-700 hover:text-navy">
          <Phone className="size-4" aria-hidden="true" />
          {t.call}
        </a>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="relative rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} className="sr-only" />
      <p className="text-sm font-semibold text-sky-700">{fmt(t.stepLabel, { n: step, total: 3 })}</p>
      <ol className="mt-3 grid grid-cols-3 gap-2" aria-label={t.steps.need + " / " + t.steps.contact + " / " + t.steps.review}>
        {([1, 2, 3] as const).map((n) => (
          <li key={n}>
            <span className={`block h-1.5 rounded-full transition-colors duration-500 ${bar(n)}`} />
            <span className={`mt-2 block text-xs font-semibold sm:text-sm ${n === step ? "text-navy" : "text-ink-muted"}`} aria-current={n === step ? "step" : undefined}>
              {[t.steps.need, t.steps.contact, t.steps.review][n - 1]}
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-7 grid gap-5">
        {step === 1 && (
          <>
            <Field id="rq-service" title={t.service}>
              <select id="rq-service" value={serviceValue} onChange={(e) => setService(e.target.value)} className={field}>
                {services.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="rq-details" title={t.details} help={t.detailsHelp} error={errors.details}>
              <textarea
                {...invalid("details")}
                rows={5}
                maxLength={500}
                value={detailsValue}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={examples[serviceValue]}
                className={`${field} h-auto py-3 leading-relaxed`}
              />
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <Field id="rq-name" title={t.name} error={errors.name}>
              <input {...invalid("name")} type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
            </Field>
            <Field id="rq-phone" title={t.phone} help={t.phoneHelp} error={errors.phone}>
              <input {...invalid("phone")} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className={`${field} text-start`} />
            </Field>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-navy sm:text-base">{t.via}</legend>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {(["call", "whatsapp", "telegram"] as const).map((value) => (
                  <label key={value} className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-2 text-center text-sm font-semibold ring-1 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sky-700 sm:text-base ${via === value ? "bg-navy text-white ring-navy" : "bg-white text-navy ring-line hover:ring-sky"}`}>
                    <input type="radio" name="via" value={value} checked={via === value} onChange={() => setVia(value)} className="sr-only" />
                    {t.vias[value]}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field id="rq-email" title={t.email}>
              <input id="rq-email" type="email" autoComplete="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} text-start`} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="rq-language" title={t.language}>
                <select id="rq-language" value={language} onChange={(e) => setLanguage(e.target.value)} className={field}>
                  {languages.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="rq-time" title={t.time}>
                <select id="rq-time" value={time} onChange={(e) => setTime(e.target.value)} className={field}>
                  {timeOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <h2 className="text-xl font-bold text-navy">{t.reviewTitle}</h2>
              <p className="mt-1 text-ink-muted">{t.reviewHelp}</p>
            </div>
            <dl className="divide-y divide-line rounded-2xl bg-surface px-4 ring-1 ring-line">
              {row(t.service, labelOf(services, serviceValue), 1)}
              {row(t.details, detailsValue.trim(), 1)}
              {row(t.name, name.trim(), 2)}
              {row(t.phone, phone.trim(), 2)}
              {email.trim() && row(t.email, email.trim(), 2)}
              {row(t.via, t.vias[via], 2)}
              {row(t.language, labelOf(languages, language), 2)}
              {row(t.time, labelOf(timeOptions, time), 2)}
            </dl>
            <div>
              <label className="flex cursor-pointer items-start gap-3 text-navy">
                <input {...invalid("consent")} type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[#1f2f63]" />
                <span>{t.consent}</span>
              </label>
              {errors.consent && (
                <p id="rq-consent-error" role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                  {errors.consent}
                </p>
              )}
            </div>
            {problem && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {problem}
              </p>
            )}
            <a href={`tel:${contact.tel}`} className="inline-flex items-center gap-2 font-semibold text-sky-700 hover:text-navy">
              <Phone className="size-4" aria-hidden="true" />
              {t.call}
            </a>
            <p className="rounded-xl bg-sky-50 px-4 py-3 text-sm text-navy ring-1 ring-sky-100">{t.note}</p>
          </>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        {step > 1 ? (
          <button type="button" onClick={() => setStep(step - 1)} className={`${btn("outline", "md")} rounded-full`}>
            <ArrowLeft className={`size-4.5 ${flipRtl}`} aria-hidden="true" />
            {t.back}
          </button>
        ) : (
          <span />
        )}
        {step < 3 ? (
          <button type="submit" className={`${btn("primary", "lg")} rounded-full`}>
            {t.next}
            <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
          </button>
        ) : (
          <button type="submit" disabled={status === "sending"} className={`${btn("accent", "lg")} rounded-full disabled:opacity-70`}>
            {status === "sending" && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
            {status === "sending" ? t.sending : t.send}
          </button>
        )}
      </div>
    </form>
  );
}
