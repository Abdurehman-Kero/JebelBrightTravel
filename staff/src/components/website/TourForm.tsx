"use client";

import { useState, type FormEvent } from "react";
import { Field, fieldClass } from "@/components/ui/Field";
import { FormFooter } from "./Controls";
import { FocusPicker } from "./FocusPicker";
import { PictureField } from "./PictureField";
import { TextFields } from "./TextFields";
import { blankTour, checkTour, tourValues, type TourProblems, type TourValues } from "./tour-values";
import { tourThemes, type TourItem, type TourTheme, type WebsiteLabels } from "./types";

type Props = { labels: WebsiteLabels; initial?: TourItem; busy: boolean; error?: string; onSubmit: (values: TourValues) => void; onCancel: () => void };

/** One tour package: what its card shows, then what its page tells. Only the name and the short description are required. */
export function TourForm({ labels, initial, busy, error, onSubmit, onCancel }: Props) {
  const t = labels.website.tours;
  const c = labels.website.common;
  const [values, setValues] = useState<TourValues>(initial ? tourValues(initial) : blankTour());
  const [problems, setProblems] = useState<TourProblems>({});
  const set = <K extends keyof TourValues>(key: K, value: TourValues[K]) => setValues((current) => ({ ...current, [key]: value }));
  const id = initial?.id ?? "new";
  const problem = (field: keyof TourProblems) => (problems[field] ? labels.website.errors[problems[field]] : undefined);

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = checkTour(values);
    setProblems(found);
    if (Object.keys(found).length === 0) onSubmit(values);
  }

  const texts = (field: "title" | "text" | "location" | "category" | "details" | "includes" | "highlight", label: string, rows?: number) => (
    <TextFields id={`tour-${field}-${id}`} label={label} value={values[field]} onChange={(next) => set(field, next)} labels={labels} rows={rows} error={problem(field)} />
  );
  const number = (field: "days" | "nights" | "rating", label: string, help: string) => (
    <Field id={`tour-${field}-${id}`} label={label} help={help} error={problem(field)}>
      <input id={`tour-${field}-${id}`} dir="ltr" inputMode="decimal" value={values[field]} onChange={(event) => set(field, event.target.value)} aria-invalid={problems[field] ? true : undefined} className={`${fieldClass} h-12 text-start`} />
    </Field>
  );
  const check = (field: "featured" | "published", label: string) => (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" checked={values[field]} onChange={(event) => set(field, event.target.checked)} className="size-4 accent-navy" />
      <span className="font-semibold text-navy">{label}</span>
    </label>
  );

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
      <PictureField label={c.photo} help={t.photoHelp} image={values.photo} onChange={(photo) => setValues((current) => ({ ...current, photo, photoCredit: "" }))} labels={labels} />
      {values.photo && <FocusPicker image={values.photo} x={values.focusX} y={values.focusY} onChange={(x, y) => setValues((current) => ({ ...current, focusX: x, focusY: y }))} labels={labels} />}
      {values.photo && (
        <Field id={`tour-credit-${id}`} label={t.photoCredit} help={t.photoCreditHelp}>
          <input id={`tour-credit-${id}`} dir="auto" maxLength={160} value={values.photoCredit} onChange={(event) => set("photoCredit", event.target.value)} className={`${fieldClass} h-12 text-start`} />
        </Field>
      )}
      {texts("title", t.tourTitle)}
      {texts("text", t.text, 3)}
      {texts("location", t.location)}
      {texts("category", t.category)}
      <Field id={`tour-theme-${id}`} label={t.theme} help={t.themeHelp}>
        <select id={`tour-theme-${id}`} value={values.theme} onChange={(event) => set("theme", event.target.value as TourTheme | "")} className={`${fieldClass} h-12`}>
          <option value="">{t.themeNone}</option>
          {tourThemes.map((theme) => (
            <option key={theme} value={theme}>
              {t.themes[theme]}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid gap-5 sm:grid-cols-3">
        {number("days", t.days, t.daysHelp)}
        {number("nights", t.nights, t.nightsHelp)}
        {number("rating", t.rating, t.ratingHelp)}
      </div>
      {texts("details", t.details, 5)}
      {texts("includes", t.includes, 5)}
      {texts("highlight", t.highlight, 3)}
      {check("featured", t.featured)}
      {check("published", c.publish)}
      <FormFooter busy={busy} error={error} onCancel={onCancel} labels={labels} />
    </form>
  );
}
