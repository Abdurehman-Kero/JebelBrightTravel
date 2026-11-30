"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Field, fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { fmt } from "@/i18n/format";
import { FocusPicker } from "./FocusPicker";
import { FormFooter, ItemActions, ItemCard, ListError, ListHeader, PublishChip } from "./Controls";
import { PictureField } from "./PictureField";
import { TextFields } from "./TextFields";
import { cleanTexts, emptyTexts, pictureUrl, type Img, type Texts, type TourItem, type WebsiteLabels } from "./types";
import { useContent } from "./useContent";

type Values = { photo: Img | null; title: Texts; text: Texts; days: string; focusX: number; focusY: number; published: boolean };
const blank = (): Values => ({ photo: null, title: emptyTexts(), text: emptyTexts(), days: "", focusX: 50, focusY: 50, published: true });
const fromItem = (item: TourItem): Values => ({ photo: item.photo, title: { ...item.title }, text: { ...item.text }, days: item.days === null ? "" : String(item.days), focusX: item.focusX, focusY: item.focusY, published: item.published });

function TourForm({ labels, initial, busy, error, onSubmit, onCancel }: { labels: WebsiteLabels; initial?: TourItem; busy: boolean; error?: string; onSubmit: (values: Values) => void; onCancel: () => void }) {
  const t = labels.website.tours;
  const c = labels.website.common;
  const e = labels.website.errors;
  const [values, setValues] = useState<Values>(initial ? fromItem(initial) : blank());
  const [problem, setProblem] = useState<{ photo?: string; title?: string; text?: string; days?: string }>({});
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));
  const id = initial?.id ?? "new";

  function submit(event: FormEvent) {
    event.preventDefault();
    const days = values.days.trim();
    const next = {
      photo: values.published && !values.photo ? e.needs_photo : undefined,
      title: values.title.en.trim() ? undefined : e.english,
      text: values.text.en.trim() ? undefined : e.english,
      days: days !== "" && !(/^\d+$/.test(days) && Number(days) >= 1 && Number(days) <= 60) ? e.invalid : undefined,
    };
    setProblem(next);
    if (Object.values(next).some(Boolean)) return;
    onSubmit(values);
  }

  return (
    <Card className="p-4 sm:p-6">
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
        <h3 className="text-lg font-bold text-navy">{initial ? c.edit : t.add}</h3>
        <PictureField label={c.photo} help={t.photoHelp} image={values.photo} onChange={(photo) => set("photo", photo)} labels={labels} error={problem.photo} />
        {values.photo && <FocusPicker image={values.photo} x={values.focusX} y={values.focusY} onChange={(x, y) => setValues((current) => ({ ...current, focusX: x, focusY: y }))} labels={labels} />}
        <TextFields id={`tour-title-${id}`} label={t.tourTitle} value={values.title} onChange={(title) => set("title", title)} labels={labels} error={problem.title} />
        <TextFields id={`tour-text-${id}`} label={t.text} value={values.text} onChange={(text) => set("text", text)} labels={labels} rows={3} error={problem.text} />
        <Field id={`tour-days-${id}`} label={t.days} help={t.daysHelp} error={problem.days}>
          <input id={`tour-days-${id}`} dir="ltr" inputMode="numeric" value={values.days} onChange={(event) => set("days", event.target.value)} aria-invalid={problem.days ? true : undefined} className={`${fieldClass} h-12 text-start sm:max-w-32`} />
        </Field>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={values.published} onChange={(event) => set("published", event.target.checked)} className="size-4 accent-navy" />
          <span className="font-semibold text-navy">{c.publish}</span>
        </label>
        <FormFooter busy={busy} error={error} onCancel={onCancel} labels={labels} />
      </form>
    </Card>
  );
}

const body = (values: Values) => ({
  title: cleanTexts(values.title),
  text: cleanTexts(values.text),
  days: values.days.trim() === "" ? null : Number(values.days),
  photoId: values.photo?.id ?? null,
  focusX: values.focusX,
  focusY: values.focusY,
  published: values.published,
});

/** Tours inside Ethiopia: a photo card each (shown on the home page and the tours page), in this order. The other places are in `TourPlaces`. */
export function ToursManager({ labels, initial }: { labels: WebsiteLabels; initial: TourItem[] }) {
  const t = labels.website.tours;
  const c = labels.website.common;
  const content = useContent<TourItem>(initial, "tours", labels);
  const [mode, setMode] = useState<"add" | string | null>(null);
  const busy = content.busy !== null;

  return (
    <div className="grid grid-cols-1 gap-4">
      <ListHeader title={t.title} count={content.items.length} adding={mode === "add"} onAdd={() => { content.setError(undefined); setMode("add"); }} addLabel={t.add} />
      {mode === "add" && (
        <TourForm
          labels={labels}
          busy={content.busy === "create"}
          error={content.error}
          onCancel={() => setMode(null)}
          onSubmit={async (values) => {
            if (await content.create(body(values))) setMode(null);
          }}
        />
      )}
      {mode !== "add" && <ListError message={content.error} />}
      {content.items.length === 0 && mode !== "add" && <p className="text-ink-muted">{c.empty}</p>}
      <ul className="grid grid-cols-1 gap-3">
        {content.items.map((item, index) => (
          <li key={item.id}>
            {mode === item.id ? (
              <TourForm
                labels={labels}
                initial={item}
                busy={content.busy === item.id}
                error={content.error}
                onCancel={() => setMode(null)}
                onSubmit={async (values) => {
                  if (await content.update(item.id, body(values))) setMode(null);
                }}
              />
            ) : (
              <ItemCard
                thumb={item.photo ? <Image src={pictureUrl(item.photo.key)} alt="" width={96} height={96} unoptimized className="size-20 shrink-0 rounded-xl object-cover sm:size-24" style={{ objectPosition: `${item.focusX}% ${item.focusY}%` }} /> : undefined}
                title={item.title.en}
                lines={item.days !== null ? [fmt(t.daysLine, { n: item.days })] : []}
                chips={<PublishChip published={item.published} labels={labels} />}
                actions={
                  <ItemActions
                    labels={labels}
                    name={item.title.en}
                    published={item.published}
                    busy={busy}
                    index={index}
                    count={content.items.length}
                    onEdit={() => { content.setError(undefined); setMode(item.id); }}
                    onPublish={() => void content.update(item.id, { published: !item.published })}
                    onMove={(direction) => void content.move(item.id, direction)}
                    onDelete={() => void content.remove(item.id)}
                  />
                }
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
