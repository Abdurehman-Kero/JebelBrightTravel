import { useId, useState, type FormEvent } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { isValidPhone } from "./phone";

export type Option = { value: string; label: string };
export type RequestWords = Dictionary["request"];
export type Via = "call" | "whatsapp" | "telegram";

export type RequestValues = {
  service: string;
  details: string;
  name: string;
  phone: string;
  email: string;
  language: string;
  time: string;
  /** How the visitor would like us to reach them (the Staff Portal shows it on the request). */
  via: Via;
  consent: boolean;
  /** A box no person sees: programs that fill every box fill it, and their request is quietly dropped by the API. */
  trap: string;
};

/**
 * The state of the two-step request form and its sending. `query` is the part of the address after "?": `service` and
 * `details` start filled in from it, so "Book now" arrives with the trip already named.
 */
export function useRequest({ t, services, defaultLanguage, query }: { t: RequestWords; services: Option[]; defaultLanguage: string; query: string }) {
  const params = new URLSearchParams(query);
  const asked = params.get("service");
  const [values, setValues] = useState<RequestValues>({
    service: services.some((s) => s.value === asked) ? (asked as string) : (services[0]?.value ?? ""),
    details: (params.get("details") ?? "").slice(0, 500),
    name: "",
    phone: "",
    email: "",
    language: defaultLanguage,
    time: "any",
    via: "call",
    consent: false,
    trap: "",
  });
  const [step, setStep] = useState<1 | 2>(1);
  const [errors, setErrors] = useState<Partial<Record<keyof RequestValues, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [reference, setReference] = useState("");
  const [problem, setProblem] = useState<string>();
  /** Makes the ids unique: the full page and the pop-up can both be on screen. */
  const uid = useId();

  const set = <K extends keyof RequestValues>(key: K, value: RequestValues[K]) => setValues((current) => ({ ...current, [key]: value }));

  const check = (): Partial<Record<keyof RequestValues, string>> => {
    const found: Partial<Record<keyof RequestValues, string>> = {};
    if (step === 1 && !values.details.trim()) found.details = t.errors.required;
    if (step === 2) {
      if (!values.name.trim()) found.name = t.errors.required;
      if (!isValidPhone(values.phone)) found.phone = t.errors.phone;
      if (!values.consent) found.consent = t.errors.consent;
    }
    return found;
  };

  /** Sends the request to our own API: it becomes a request in the Staff Portal's Inbox and the visitor gets its reference number. */
  const send = async () => {
    setStatus("sending");
    setProblem(undefined);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ service: values.service, details: values.details.trim(), name: values.name.trim(), phone: values.phone.trim(), email: values.email.trim(), language: values.language, callTime: values.time, preferred: values.via, consent: values.consent, website: values.trap }),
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

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    const found = check();
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      event.currentTarget.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    if (step === 1) setStep(2);
    else void send();
  };

  return { uid, values, set, step, setStep, errors, status, reference, problem, submit };
}

export type RequestState = ReturnType<typeof useRequest>;

/** The attributes a checked control carries: its id, and what says it is wrong. */
export const control = (state: RequestState, key: keyof RequestValues) => ({
  id: `${state.uid}-${key}`,
  "data-field": key,
  "aria-invalid": state.errors[key] ? true : undefined,
  "aria-describedby": state.errors[key] ? `${state.uid}-${key}-error` : `${state.uid}-${key}-help`,
});
