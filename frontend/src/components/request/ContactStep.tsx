import { ChevronDown, MessageCircle, Phone, Send } from "lucide-react";
import { Field, field } from "./fields";
import { control, type Option, type RequestState, type RequestWords, type Via } from "./useRequest";

const vias: { value: Via; Icon: typeof Phone }[] = [
  { value: "call", Icon: Phone },
  { value: "whatsapp", Icon: MessageCircle },
  { value: "telegram", Icon: Send },
];

/** Step 2: how to reach the visitor. Only the name and phone are needed; the rest waits behind "More options". */
export function ContactStep({ state, t, languages, tel }: { state: RequestState; t: RequestWords; languages: Option[]; tel: string }) {
  const { uid, values, set, errors, problem } = state;
  const times = (Object.keys(t.times) as (keyof RequestWords["times"])[]).map((value) => ({ value, label: t.times[value] }));
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${uid}-name`} title={t.name} error={errors.name}>
          <input {...control(state, "name")} type="text" autoComplete="name" value={values.name} onChange={(event) => set("name", event.target.value)} className={field} />
        </Field>
        <Field id={`${uid}-phone`} title={t.phone} error={errors.phone}>
          <input {...control(state, "phone")} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" value={values.phone} onChange={(event) => set("phone", event.target.value)} placeholder="+251 91 123 4567" className={`${field} text-start`} />
        </Field>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy">{t.via}</legend>
        <div className="grid grid-cols-3 gap-2">
          {vias.map(({ value, Icon }) => (
            <label key={value} className="relative flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-1.5 text-center text-xs font-semibold text-navy transition-colors hover:border-sky has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky-700 sm:text-sm">
              <input type="radio" name={`${uid}-via`} value={value} checked={values.via === value} onChange={() => set("via", value)} className="sr-only" />
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {t.vias[value]}
            </label>
          ))}
        </div>
      </fieldset>
      <details className="group rounded-xl ring-1 ring-line">
        <summary className="flex min-h-12 items-center justify-between gap-3 rounded-xl px-4 text-sm font-semibold text-navy">
          {t.moreOptions}
          <ChevronDown className="size-4 shrink-0 text-ink-muted transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="grid gap-4 border-t border-line p-4">
          <Field id={`${uid}-email`} title={t.email}>
            <input id={`${uid}-email`} type="email" autoComplete="email" dir="ltr" value={values.email} onChange={(event) => set("email", event.target.value)} className={`${field} text-start`} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id={`${uid}-language`} title={t.language}>
              <select id={`${uid}-language`} value={values.language} onChange={(event) => set("language", event.target.value)} className={field}>
                {languages.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field id={`${uid}-time`} title={t.time}>
              <select id={`${uid}-time`} value={values.time} onChange={(event) => set("time", event.target.value)} className={field}>
                {times.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </div>
      </details>
      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm text-navy">
          <input {...control(state, "consent")} type="checkbox" checked={values.consent} onChange={(event) => set("consent", event.target.checked)} className="mt-0.5 size-5 shrink-0 accent-navy" />
          <span>{t.consent}</span>
        </label>
        {errors.consent && (
          <p id={`${uid}-consent-error`} role="alert" className="mt-1.5 text-sm font-medium text-red-700">
            {errors.consent}
          </p>
        )}
      </div>
      {problem && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {problem}
        </p>
      )}
      <p className="text-sm text-ink-muted">
        {t.note}{" "}
        <a href={`tel:${tel}`} className="font-semibold text-sky-700 hover:text-navy">
          {t.call}
        </a>
      </p>
    </>
  );
}
