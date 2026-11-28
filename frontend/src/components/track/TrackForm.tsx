"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Phone, Search } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { isValidPhone } from "@/components/request/phone";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { btn } from "@/components/ui/styles";

type Props = {
  t: Dictionary["track"];
  /** The request form's phone label and error messages, reused here. */
  req: { phone: string; errors: { required: string; phone: string } };
  /** The one booking the preview can show, so the owner can see the design before the system exists. */
  sample: { reference: string; phone: string; title: string; sampleLabel: string };
  tel: string;
  telLabel: string;
};

const stageOrder = ["received", "priced", "accepted", "deposit", "documents", "visa", "tickets", "ready"] as const;
/** In the sample, the first five stages are done and the visa is in progress. */
const SAMPLE_CURRENT = 5;

const field =
  "h-12 w-full rounded-xl border border-line bg-white px-4 text-navy focus-visible:outline-2 focus-visible:outline-sky-700 aria-[invalid=true]:border-red-600";

/**
 * Tracking page, M1 preview: reference number and phone number in, the booking's stages out. There is no booking
 * system yet (milestone M4), so only the sample reference shows a result, clearly marked; anything else says that
 * online tracking is not open yet and points to a phone call. Nothing is sent anywhere.
 */
export function TrackForm({ t, req, sample, tel, telLabel }: Props) {
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ reference?: string; phone?: string }>({});
  const [result, setResult] = useState<null | "sample" | "notFound">(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Move focus to the answer, so a screen reader reads it.
  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: { reference?: string; phone?: string } = {};
    if (!reference.trim()) next.reference = req.errors.required;
    if (!isValidPhone(phone)) next.phone = req.errors.phone;
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      setResult(null);
      document.getElementById(`tr-${first}`)?.focus();
      return;
    }
    setResult(reference.trim().toUpperCase() === sample.reference ? "sample" : "notFound");
  };
  const showSample = () => {
    setReference(sample.reference);
    setPhone(sample.phone);
    setErrors({});
    setResult("sample");
  };
  const reset = () => {
    setReference("");
    setPhone("");
    setErrors({});
    setResult(null);
  };

  const status = (i: number) => (i < SAMPLE_CURRENT ? "done" : i === SAMPLE_CURRENT ? "current" : "next");
  const statusLabel = { done: t.done, current: t.current, next: t.next } as const;

  return (
    <div className="grid gap-6">
      <form noValidate onSubmit={submit} className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="tr-reference" className="block text-sm font-semibold text-navy">
              {t.reference}
            </label>
            <input
              id="tr-reference"
              type="text"
              dir="ltr"
              autoCapitalize="characters"
              autoComplete="off"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              aria-invalid={errors.reference ? true : undefined}
              aria-describedby={errors.reference ? "tr-reference-error" : "tr-reference-help"}
              className={`${field} mt-1.5 text-start`}
            />
            {errors.reference ? (
              <p id="tr-reference-error" role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                {errors.reference}
              </p>
            ) : (
              <p id="tr-reference-help" className="mt-1.5 text-sm text-ink-muted">
                {t.referenceHelp}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="tr-phone" className="block text-sm font-semibold text-navy">
              {req.phone}
            </label>
            <input
              id="tr-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? "tr-phone-error" : undefined}
              className={`${field} mt-1.5 text-start`}
            />
            {errors.phone && (
              <p id="tr-phone-error" role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                {errors.phone}
              </p>
            )}
          </div>
        </div>
        <button type="submit" className={`${btn("primary", "lg")} mt-6 w-full rounded-full sm:w-auto`}>
          <Search className="size-5" aria-hidden="true" />
          {t.submit}
        </button>
        <p className="mt-5 flex flex-wrap items-center gap-x-2 border-t border-line pt-5 text-sm text-ink-muted">
          {t.sampleHint}
          <button type="button" onClick={showSample} className="font-semibold text-sky-700 underline-offset-4 hover:text-navy hover:underline">
            {t.trySample}
          </button>
        </p>
      </form>

      {result && (
        <div ref={resultRef} tabIndex={-1} className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line outline-none sm:p-8">
          {result === "notFound" ? (
            <div role="alert">
              <p className="font-semibold text-navy">{t.notFound}</p>
              <a href={`tel:${tel}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-sky-700 hover:text-navy">
                <Phone className="size-4" aria-hidden="true" />
                <span dir="ltr">{telLabel}</span>
              </a>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-navy sm:text-lg">{sample.title}</p>
                  <p className="mt-0.5 text-sm text-ink-muted" dir="ltr">
                    {sample.reference}
                  </p>
                </div>
                <SampleBadge label={sample.sampleLabel} />
              </div>

              <ol className="mt-6">
                {stageOrder.map((key, i) => {
                  const s = status(i);
                  const last = i === stageOrder.length - 1;
                  return (
                    <li key={key} aria-current={s === "current" ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
                      {!last && <span aria-hidden="true" className={`absolute start-[0.9375rem] top-8 h-[calc(100%-1.5rem)] w-0.5 ${s === "done" ? "bg-navy" : "bg-line"}`} />}
                      <span
                        aria-hidden="true"
                        className={`relative grid size-8 shrink-0 place-items-center rounded-full ${
                          s === "done" ? "bg-navy text-white" : s === "current" ? "bg-sky text-navy ring-4 ring-sky-100" : "border-2 border-line bg-white"
                        }`}
                      >
                        {s === "done" ? <Check className="size-4" /> : s === "current" ? <span className="size-2.5 rounded-full bg-navy" /> : null}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-1">
                        <span className={s === "next" ? "text-ink-muted" : "font-semibold text-navy"}>{t.stages[key]}</span>
                        <span className={`text-sm font-semibold ${s === "current" ? "rounded-full bg-sky-50 px-2.5 py-0.5 text-sky-700" : "text-ink-muted"}`}>{statusLabel[s]}</span>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-6 rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-100">
                <p className="text-sm font-semibold text-sky-700">{t.updateTitle}</p>
                <p className="mt-1 text-navy">{t.sampleUpdate}</p>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <a href={`tel:${tel}`} className="inline-flex items-center gap-2 font-semibold text-sky-700 hover:text-navy">
                  <Phone className="size-4" aria-hidden="true" />
                  {t.help}
                  <span dir="ltr">{telLabel}</span>
                </a>
                <button type="button" onClick={reset} className="font-semibold text-sky-700 underline-offset-4 hover:text-navy hover:underline">
                  {t.another}
                </button>
              </div>
            </>
          )}
          <p className="mt-5 rounded-xl bg-surface px-4 py-3 text-sm text-ink-muted ring-1 ring-line">{t.note}</p>
        </div>
      )}
    </div>
  );
}
