"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, TriangleAlert, Users } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Field, fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { buttonOutline } from "@/components/staff/styles";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { FormFooter, ItemActions, ItemCard, ListError, ListHeader } from "./Controls";
import { blankDeparture, checkDeparture, departureBody, departureValues, type DepartureValues } from "./departure-values";
import { packageIncludes, type DepartureItem, type LevelItem, type PackageInclude, type WebsiteLabels } from "./types";
import { useContent } from "./useContent";

function DepartureForm({ labels, levels, initial, busy, error, onSubmit, onCancel }: { labels: WebsiteLabels; levels: LevelItem[]; initial?: DepartureItem; busy: boolean; error?: string; onSubmit: (values: DepartureValues) => void; onCancel: () => void }) {
  const d = labels.website.departures;
  const c = labels.website.common;
  const e = labels.website.errors;
  const [values, setValues] = useState<DepartureValues>(initial ? departureValues(initial) : blankDeparture(levels[0]?.id ?? ""));
  const [problem, setProblem] = useState<Partial<Record<"level" | "date" | "returnDate" | "capacity" | "seatsSold" | "hotel", string>>>({});
  const set = <K extends keyof DepartureValues>(key: K, value: DepartureValues[K]) => setValues((current) => ({ ...current, [key]: value }));
  const id = initial?.id ?? "new";
  const toggle = (key: PackageInclude) => set("includes", values.includes.includes(key) ? values.includes.filter((item) => item !== key) : [...values.includes, key]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = checkDeparture(values);
    const next = Object.fromEntries(Object.entries(found).map(([field, code]) => [field, e[code]]));
    setProblem(next);
    if (Object.keys(next).length === 0) onSubmit(values);
  }

  return (
    <Card className="p-4 sm:p-6">
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
        <h3 className="text-lg font-bold text-navy">{initial ? c.edit : d.add}</h3>
        <Field id={`level-${id}`} label={d.level} error={problem.level}>
          <select id={`level-${id}`} value={values.levelId} onChange={(event) => set("levelId", event.target.value)} aria-invalid={problem.level ? true : undefined} className={`${fieldClass} h-12`}>
            {levels.map((level) => (
              <option key={level.id} value={level.id}>
                {level.title.en}
                {level.published ? "" : ` (${c.draft})`}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`date-${id}`} label={d.date} error={problem.date} help={d.pastHelp}>
            <input id={`date-${id}`} type="date" value={values.date} onChange={(event) => set("date", event.target.value)} aria-invalid={problem.date ? true : undefined} className={`${fieldClass} h-12`} />
          </Field>
          <Field id={`return-${id}`} label={d.returnDate} error={problem.returnDate} help={d.returnHelp}>
            <input id={`return-${id}`} type="date" value={values.returnDate} min={values.date || undefined} onChange={(event) => set("returnDate", event.target.value)} aria-invalid={problem.returnDate ? true : undefined} className={`${fieldClass} h-12`} />
          </Field>
          <Field id={`capacity-${id}`} label={d.capacity} error={problem.capacity}>
            <input id={`capacity-${id}`} dir="ltr" inputMode="numeric" value={values.capacity} onChange={(event) => set("capacity", event.target.value)} aria-invalid={problem.capacity ? true : undefined} className={`${fieldClass} h-12 text-start`} />
          </Field>
          <Field id={`sold-${id}`} label={d.seatsSold} error={problem.seatsSold} help={d.seatsSoldHelp}>
            <input id={`sold-${id}`} dir="ltr" inputMode="numeric" value={values.seatsSold} onChange={(event) => set("seatsSold", event.target.value)} aria-invalid={problem.seatsSold ? true : undefined} className={`${fieldClass} h-12 text-start`} />
          </Field>
        </div>
        <Field id={`hotel-${id}`} label={d.hotelDistance} error={problem.hotel} help={d.hotelHelp}>
          <input id={`hotel-${id}`} dir="ltr" inputMode="numeric" value={values.hotelDistanceM} onChange={(event) => set("hotelDistanceM", event.target.value)} aria-invalid={problem.hotel ? true : undefined} className={`${fieldClass} h-12 text-start sm:max-w-48`} />
        </Field>
        <fieldset>
          <legend className="text-sm font-semibold text-navy">{d.includes}</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {packageIncludes.map((key) => (
              <label key={key} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 ring-1 ring-inset ring-line has-[:checked]:bg-sky-50 has-[:checked]:ring-sky">
                <input type="checkbox" checked={values.includes.includes(key)} onChange={() => toggle(key)} className="size-4 accent-navy" />
                <span className="text-sm font-semibold text-navy">{d.include[key]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={values.shown} onChange={(event) => set("shown", event.target.checked)} className="size-4 accent-navy" />
          <span className="font-semibold text-navy">{c.publish}</span>
        </label>
        <FormFooter busy={busy} error={error} onCancel={onCancel} labels={labels} />
      </form>
    </Card>
  );
}

/**
 * The Umrah departures the website lists: the dates a visitor can choose on the Umrah page (and the next three on the home page),
 * with the seats left. Until bookings are made in the system, staff type how many seats are taken; the website says "Full" at 0 left
 * and "Only n seats left" under 5. A departure is shown only while it is switched on, its level is shown and its date is not past.
 */
export function DeparturesManager({ labels, locale, levels, initial }: { labels: WebsiteLabels; locale: Locale; levels: LevelItem[]; initial: DepartureItem[] }) {
  const d = labels.website.departures;
  const c = labels.website.common;
  const content = useContent<DepartureItem>(initial, "departures", labels);
  const [mode, setMode] = useState<"add" | string | null>(null);
  const busy = content.busy !== null;
  const sorted = [...content.items].sort((a, b) => a.date.localeCompare(b.date));

  if (levels.length === 0) {
    return (
      <Card className="grid grid-cols-1 gap-3 p-5">
        <p className="text-navy">{d.noLevels}</p>
        <Link href="/website/levels" className={`${buttonOutline} w-fit`}>
          {d.goLevels}
        </Link>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <ListHeader title={d.title} count={content.items.length} adding={mode === "add"} onAdd={() => { content.setError(undefined); setMode("add"); }} addLabel={d.add} />
      {mode === "add" && (
        <DepartureForm
          labels={labels}
          levels={levels}
          busy={content.busy === "create"}
          error={content.error}
          onCancel={() => setMode(null)}
          onSubmit={async (values) => {
            if (await content.create(departureBody(values))) setMode(null);
          }}
        />
      )}
      {mode !== "add" && <ListError message={content.error} />}
      {content.items.length === 0 && mode !== "add" && <p className="text-ink-muted">{c.empty}</p>}
      <ul className="grid grid-cols-1 gap-3">
        {sorted.map((item, index) => {
          // The date first: the list is in date order, and a line that starts with the date takes its direction from it in every language.
          const title = `${formatDate(item.date, locale)} · ${item.level.en}`;
          const lines = [
            [item.returnDate ? `${formatDate(item.date, locale)} - ${formatDate(item.returnDate, locale)}` : null, item.days !== null ? fmt(d.days, { n: item.days }) : null].filter(Boolean).join(" · "),
            fmt(d.seatsLine, { taken: item.seatsSold, total: item.capacity, left: item.seatsLeft }),
            ...(item.seatsHeld > 0 ? [fmt(d.held, { n: item.seatsHeld })] : []),
            ...(item.hotelDistanceM !== null ? [fmt(d.hotelLine, { n: item.hotelDistanceM })] : []),
            ...(item.includes.length > 0 ? [item.includes.map((key) => d.include[key]).join(" · ")] : []),
          ];
          return (
            <li key={item.id}>
              {mode === item.id ? (
                <DepartureForm
                  labels={labels}
                  levels={levels}
                  initial={item}
                  busy={content.busy === item.id}
                  error={content.error}
                  onCancel={() => setMode(null)}
                  onSubmit={async (values) => {
                    if (await content.update(item.id, departureBody(values))) setMode(null);
                  }}
                />
              ) : (
                <ItemCard
                  title={title}
                  lines={lines}
                  chips={
                    <>
                      <Chip tone={item.shown ? "success" : "neutral"} Icon={item.shown ? Eye : EyeOff}>
                        {item.shown ? c.published : d.hidden}
                      </Chip>
                      {item.seatsLeft === 0 && (
                        <Chip tone="neutral" Icon={Users}>
                          {d.full}
                        </Chip>
                      )}
                      {item.seatsLeft > 0 && item.seatsLeft < 5 && (
                        <Chip tone="warning" Icon={TriangleAlert}>
                          {d.few}
                        </Chip>
                      )}
                    </>
                  }
                  actions={
                    <ItemActions
                      labels={labels}
                      name={title}
                      published={item.shown}
                      busy={busy}
                      index={index}
                      count={sorted.length}
                      onEdit={() => { content.setError(undefined); setMode(item.id); }}
                      onPublish={() => void content.update(item.id, { shown: !item.shown })}
                      onDelete={() => void content.remove(item.id)}
                    />
                  }
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
