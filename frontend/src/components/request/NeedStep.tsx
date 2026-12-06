import { BedDouble, CarFront, MoonStar, Mountain, Plane, Stamp, Tent, type LucideIcon } from "lucide-react";
import { Field, field } from "./fields";
import { control, type Option, type RequestState, type RequestWords } from "./useRequest";

const icons: Record<string, LucideIcon> = { umrah: MoonStar, hajj: Tent, flights: Plane, visas: Stamp, tours: Mountain, hotels: BedDouble, transport: CarFront };

/** Step 1: the service, picked from buttons with a picture of each, and a few words about the trip. */
export function NeedStep({ state, t, services, examples }: { state: RequestState; t: RequestWords; services: Option[]; examples: Record<string, string> }) {
  const { values, set, errors } = state;
  return (
    <>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-navy">{t.service}</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {services.map((service) => {
            const Icon = icons[service.value] ?? Mountain;
            return (
              <label
                key={service.value}
                className="relative flex min-h-[4.75rem] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-1.5 py-2 text-center text-xs font-semibold leading-snug text-navy transition-colors hover:border-sky has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky-700"
              >
                <input type="radio" name={`${state.uid}-service`} value={service.value} checked={values.service === service.value} onChange={() => set("service", service.value)} className="sr-only" />
                <Icon className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                {service.label}
              </label>
            );
          })}
        </div>
      </fieldset>
      <Field id={`${state.uid}-details`} title={t.details} help={t.detailsHelp} error={errors.details}>
        <textarea {...control(state, "details")} rows={3} maxLength={500} value={values.details} onChange={(event) => set("details", event.target.value)} placeholder={examples[values.service]} className={`${field} h-auto py-3 leading-relaxed`} />
      </Field>
    </>
  );
}
