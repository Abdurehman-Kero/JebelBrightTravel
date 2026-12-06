"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CircleCheck, LoaderCircle, Phone } from "lucide-react";
import { fmt } from "@/i18n/format";
import { btn, flipRtl } from "@/components/ui/styles";
import { ContactStep } from "./ContactStep";
import { NeedStep } from "./NeedStep";
import { useRequest, type Option, type RequestWords } from "./useRequest";

export type RequestFormProps = {
  t: RequestWords;
  services: Option[];
  languages: Option[];
  /** Example text per service, shown as the placeholder of the details field. */
  examples: Record<string, string>;
  defaultLanguage: string;
  /** The main phone number, for "call us instead". */
  contact: { tel: string };
  /** The part of the address after "?": what the visitor asked about. */
  query?: string;
  /** In the pop-up the steps scroll and the buttons stay at the bottom; on the page it is a card. */
  popup?: { closeLabel: string };
};

/**
 * The request form, in two short steps: what you need, then how to reach you. Sending puts it in the Staff Portal's Inbox
 * and shows the visitor its reference number; nothing goes through WhatsApp or Telegram. It is the same form on the request
 * page and in the pop-up that every "Book" and "Request" button opens.
 */
export function RequestForm({ t, services, languages, examples, defaultLanguage, contact, query = "", popup }: RequestFormProps) {
  const state = useRequest({ t, services, defaultLanguage, query });
  const { step, setStep, status, reference } = state;
  const router = useRouter();
  const body = useRef<HTMLDivElement>(null);
  // A new step starts at its top. (A block, so the effect returns nothing: browsers now answer scrollTo with a promise.)
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [step]);

  const shell = popup ? "flex min-h-0 flex-1 flex-col" : "rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8";
  const scroller = popup ? "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-4 sm:px-7" : "";

  if (status === "done") {
    return (
      <div className={shell}>
        <div role="status" className={`${scroller} ${popup ? "text-center" : ""}`}>
          <CircleCheck className={`size-14 text-success ${popup ? "mx-auto mt-2" : ""}`} strokeWidth={1.5} aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-bold text-navy">{t.doneTitle}</h2>
          <p className="mt-2 text-ink-muted sm:text-lg">{t.doneText}</p>
          {reference && (
            <div className="mt-5 rounded-2xl bg-surface px-5 py-4 ring-1 ring-line">
              <p className="text-sm text-ink-muted">{t.doneReference}</p>
              <p dir="ltr" className={`mt-1 text-2xl font-bold tracking-wide text-navy ${popup ? "text-center" : "text-start"}`}>
                {reference}
              </p>
            </div>
          )}
          <a href={`tel:${contact.tel}`} className="mt-5 inline-flex items-center gap-2 font-semibold text-sky-700 hover:text-navy">
            <Phone className="size-4" aria-hidden="true" />
            {t.call}
          </a>
          {popup && (
            <button type="button" onClick={() => router.back()} className={`${btn("primary", "lg")} mt-5 w-full`}>
              {popup.closeLabel}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={state.submit} className={`relative ${shell}`}>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={state.values.trap} onChange={(event) => state.set("trap", event.target.value)} className="sr-only" />
      <div className={popup ? "px-5 pt-4 sm:px-7" : ""}>
        <p className="flex items-center justify-between gap-3 text-sm font-semibold text-navy">
          <span>{[t.steps.need, t.steps.contact][step - 1]}</span>
          <span className="text-ink-muted">{fmt(t.stepLabel, { n: step, total: 2 })}</span>
        </p>
        <div aria-hidden="true" className="mt-2 grid grid-cols-2 gap-1.5">
          <span className="h-1.5 rounded-full bg-sky" />
          <span className={`h-1.5 rounded-full transition-colors duration-300 ${step === 2 ? "bg-sky" : "bg-line"}`} />
        </div>
      </div>

      <div ref={body} className={popup ? scroller : "mt-6"}>
        <div className="grid gap-4 sm:gap-5">
          {step === 1 ? <NeedStep state={state} t={t} services={services} examples={examples} /> : <ContactStep state={state} t={t} languages={languages} tel={contact.tel} />}
        </div>
      </div>

      <div className={`flex items-center gap-3 ${popup ? "border-t border-line px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-4 sm:px-7" : "mt-7"}`}>
        {step === 2 && (
          <button type="button" onClick={() => setStep(1)} className={`${btn("outline", "lg")} shrink-0`}>
            <ArrowLeft className={`size-4.5 ${flipRtl}`} aria-hidden="true" />
            {t.back}
          </button>
        )}
        <button type="submit" disabled={status === "sending"} className={`${btn(step === 1 ? "primary" : "accent", "lg")} flex-1 disabled:opacity-70`}>
          {status === "sending" && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
          {step === 1 ? t.next : status === "sending" ? t.sending : t.send}
          {step === 1 && <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}
