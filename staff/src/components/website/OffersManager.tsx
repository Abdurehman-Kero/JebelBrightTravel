"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Chip } from "@/components/ui/Chip";
import { Field, fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { fmt, formatDate } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import { FormFooter, ItemActions, ItemCard, ListError, ListHeader } from "./Controls";
import { PictureField } from "./PictureField";
import { TextFields } from "./TextFields";
import { cleanTexts, emptyTexts, pictureUrl, serviceKeys, serviceLabelKey, type Img, type OfferItem, type OfferStatus, type ServiceKey, type Texts, type WebsiteLabels } from "./types";
import { useContent } from "./useContent";

type Values = { poster: Img | null; title: Texts; serviceKey: ServiceKey | ""; linkUrl: string; startsAt: string; endsAt: string; status: OfferStatus };

/** A date as the date field wants it (YYYY-MM-DD in the person's own day, not UTC's). */
const dateInput = (value: Date) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
const blank = (): Values => ({ poster: null, title: emptyTexts(), serviceKey: "umrah", linkUrl: "", startsAt: dateInput(new Date()), endsAt: dateInput(new Date(Date.now() + 30 * 86_400_000)), status: "published" });
const fromItem = (item: OfferItem): Values => ({ poster: item.image, title: { ...item.title }, serviceKey: item.serviceKey ?? "", linkUrl: item.linkUrl ?? "", startsAt: dateInput(new Date(item.startsAt)), endsAt: dateInput(new Date(item.endsAt)), status: item.status });
const statuses: OfferStatus[] = ["draft", "published", "archived"];

function OfferForm({ labels, initial, busy, error, onSubmit, onCancel }: { labels: WebsiteLabels; initial?: OfferItem; busy: boolean; error?: string; onSubmit: (values: Values) => void; onCancel: () => void }) {
  const o = labels.website.offers;
  const c = labels.website.common;
  const e = labels.website.errors;
  const [values, setValues] = useState<Values>(initial ? fromItem(initial) : blank());
  const [problem, setProblem] = useState<{ poster?: string; title?: string; dates?: string }>({});
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));
  const id = initial?.id ?? "new";

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = {
      poster: values.status === "published" && !values.poster ? e.needs_image : undefined,
      title: values.title.en.trim() ? undefined : e.english,
      dates: values.endsAt < values.startsAt ? e.invalid_dates : undefined,
    };
    setProblem(next);
    if (next.poster || next.title || next.dates) return;
    onSubmit(values);
  }

  return (
    <Card className="p-4 sm:p-6">
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
        <h3 className="text-lg font-bold text-navy">{initial ? c.edit : o.add}</h3>
        <PictureField label={o.poster} image={values.poster} onChange={(poster) => set("poster", poster)} labels={labels} error={problem.poster} />
        <TextFields id={`title-${id}`} label={o.offerTitle} value={values.title} onChange={(title) => set("title", title)} labels={labels} error={problem.title} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`starts-${id}`} label={o.startsAt}>
            <input id={`starts-${id}`} type="date" value={values.startsAt} onChange={(event) => set("startsAt", event.target.value)} className={`${fieldClass} h-12`} />
          </Field>
          <Field id={`ends-${id}`} label={o.endsAt} error={problem.dates}>
            <input id={`ends-${id}`} type="date" value={values.endsAt} min={values.startsAt} onChange={(event) => set("endsAt", event.target.value)} aria-invalid={problem.dates ? true : undefined} className={`${fieldClass} h-12`} />
          </Field>
          <Field id={`service-${id}`} label={c.service}>
            <select id={`service-${id}`} value={values.serviceKey} onChange={(event) => set("serviceKey", event.target.value as ServiceKey | "")} className={`${fieldClass} h-12`}>
              <option value="">{c.noService}</option>
              {serviceKeys.map((key) => (
                <option key={key} value={key}>
                  {labels.services[serviceLabelKey[key]]}
                </option>
              ))}
            </select>
          </Field>
          <Field id={`status-${id}`} label={o.status}>
            <select id={`status-${id}`} value={values.status} onChange={(event) => set("status", event.target.value as OfferStatus)} className={`${fieldClass} h-12`}>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {o.statuses[status]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field id={`link-${id}`} label={o.linkUrl} help={o.linkHelp}>
          <input id={`link-${id}`} dir="ltr" inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="https://..." value={values.linkUrl} onChange={(event) => set("linkUrl", event.target.value)} className={`${fieldClass} h-12 text-start`} />
        </Field>
        <FormFooter busy={busy} error={error} onCancel={onCancel} labels={labels} />
      </form>
    </Card>
  );
}

/** What to send: the dates are the person's own days (from the start of the first to the end of the last). */
const body = (values: Values) => ({
  title: cleanTexts(values.title),
  serviceKey: values.serviceKey || null,
  imageId: values.poster?.id ?? null,
  linkUrl: values.linkUrl.trim() || null,
  startsAt: new Date(`${values.startsAt}T00:00:00`).toISOString(),
  endsAt: new Date(`${values.endsAt}T23:59:59`).toISOString(),
  status: values.status,
});

/** Announcement posters of the home page: a picture, a title per language, a service or link, and the dates it is shown between. */
export function OffersManager({ labels, locale, initial }: { labels: WebsiteLabels; locale: Locale; initial: OfferItem[] }) {
  const o = labels.website.offers;
  const c = labels.website.common;
  const content = useContent<OfferItem>(initial, "offers", labels);
  const [mode, setMode] = useState<"add" | string | null>(null);
  const busy = content.busy !== null;
  // The moment the list was shown: what is "shown now" is judged against it (read once, so rendering stays pure).
  const [now] = useState(() => Date.now());
  const day = (iso: string) => formatDate(dateInput(new Date(iso)), locale);

  /** Whether the public site shows it today: published and today is between its dates. */
  function state(item: OfferItem) {
    if (item.status !== "published") return { tone: "neutral" as const, text: o.statuses[item.status] };
    if (new Date(item.startsAt).getTime() > now) return { tone: "warning" as const, text: fmt(c.scheduled, { date: day(item.startsAt) }) };
    if (new Date(item.endsAt).getTime() < now) return { tone: "neutral" as const, text: fmt(c.ended, { date: day(item.endsAt) }) };
    return { tone: "success" as const, text: c.shown };
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <ListHeader title={o.title} count={content.items.length} adding={mode === "add"} onAdd={() => { content.setError(undefined); setMode("add"); }} addLabel={o.add} />
      {mode === "add" && (
        <OfferForm labels={labels} busy={content.busy === "create"} error={content.error} onCancel={() => setMode(null)} onSubmit={async (values) => { if (await content.create(body(values))) setMode(null); }} />
      )}
      {mode !== "add" && <ListError message={content.error} />}
      {content.items.length === 0 && mode !== "add" && <p className="text-ink-muted">{c.empty}</p>}
      <ul className="grid grid-cols-1 gap-3">
        {content.items.map((item, index) => {
          const shown = state(item);
          return (
            <li key={item.id}>
              {mode === item.id ? (
                <OfferForm labels={labels} initial={item} busy={content.busy === item.id} error={content.error} onCancel={() => setMode(null)} onSubmit={async (values) => { if (await content.update(item.id, body(values))) setMode(null); }} />
              ) : (
                <ItemCard
                  thumb={item.image ? <Image src={pictureUrl(item.image.key)} alt="" width={80} height={100} unoptimized className="h-28 w-auto max-w-24 shrink-0 rounded-xl object-cover ring-1 ring-line" /> : undefined}
                  title={item.title.en}
                  lines={[`${day(item.startsAt)} - ${day(item.endsAt)}`]}
                  chips={<Chip tone={shown.tone}>{shown.text}</Chip>}
                  actions={
                    <ItemActions
                      labels={labels}
                      name={item.title.en}
                      busy={busy}
                      index={index}
                      count={content.items.length}
                      onEdit={() => { content.setError(undefined); setMode(item.id); }}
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
