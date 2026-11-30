"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Field, fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { FocusPicker } from "./FocusPicker";
import { FormFooter, ItemActions, ItemCard, ListError, ListHeader, PublishChip } from "./Controls";
import { PictureField } from "./PictureField";
import { TextFields } from "./TextFields";
import { cleanTexts, emptyTexts, galleryCategories, pictureUrl, serviceKeys, serviceLabelKey, type GalleryCategory, type GalleryItem, type Img, type ServiceKey, type Texts, type WebsiteLabels } from "./types";
import { useContent } from "./useContent";

type Values = { image: Img | null; caption: Texts; category: GalleryCategory; serviceKey: ServiceKey | ""; focusX: number; focusY: number; featured: boolean; published: boolean };
const blank = (): Values => ({ image: null, caption: emptyTexts(), category: "umrah", serviceKey: "umrah", focusX: 50, focusY: 50, featured: false, published: true });
const fromItem = (item: GalleryItem): Values => ({ image: item.image, caption: { ...item.caption }, category: item.category, serviceKey: item.serviceKey ?? "", focusX: item.focusX, focusY: item.focusY, featured: item.featured, published: item.published });

function GalleryForm({ labels, initial, busy, error, onSubmit, onCancel }: { labels: WebsiteLabels; initial?: GalleryItem; busy: boolean; error?: string; onSubmit: (values: Values) => void; onCancel: () => void }) {
  const g = labels.website.gallery;
  const c = labels.website.common;
  const e = labels.website.errors;
  const [values, setValues] = useState<Values>(initial ? fromItem(initial) : blank());
  const [problem, setProblem] = useState<{ image?: string; caption?: string }>({});
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = { image: values.image ? undefined : e.photo, caption: values.caption.en.trim() ? undefined : e.english };
    setProblem(next);
    if (next.image || next.caption) return;
    onSubmit(values);
  }

  return (
    <Card className="p-4 sm:p-6">
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
        <h3 className="text-lg font-bold text-navy">{initial ? c.edit : g.add}</h3>
        <PictureField label={c.photo} image={values.image} onChange={(image) => set("image", image)} labels={labels} error={problem.image} />
        {values.image && <FocusPicker image={values.image} x={values.focusX} y={values.focusY} onChange={(x, y) => setValues((current) => ({ ...current, focusX: x, focusY: y }))} labels={labels} />}
        <TextFields id={`caption-${initial?.id ?? "new"}`} label={g.caption} value={values.caption} onChange={(caption) => set("caption", caption)} labels={labels} error={problem.caption} />
        <p className="-mt-3 text-sm text-ink-muted">{g.captionHelp}</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`category-${initial?.id ?? "new"}`} label={g.category}>
            <select id={`category-${initial?.id ?? "new"}`} value={values.category} onChange={(event) => set("category", event.target.value as GalleryCategory)} className={`${fieldClass} h-12`}>
              {galleryCategories.map((category) => (
                <option key={category} value={category}>
                  {g.categories[category]}
                </option>
              ))}
            </select>
          </Field>
          <Field id={`service-${initial?.id ?? "new"}`} label={c.service}>
            <select id={`service-${initial?.id ?? "new"}`} value={values.serviceKey} onChange={(event) => set("serviceKey", event.target.value as ServiceKey | "")} className={`${fieldClass} h-12`}>
              <option value="">{c.noService}</option>
              {serviceKeys.map((key) => (
                <option key={key} value={key}>
                  {labels.services[serviceLabelKey[key]]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <label className="flex min-h-11 items-start gap-3">
          <input type="checkbox" checked={values.featured} onChange={(event) => set("featured", event.target.checked)} className="mt-1 size-4 accent-navy" />
          <span>
            <span className="font-semibold text-navy">{g.featured}</span>
            <span className="block text-sm text-ink-muted">{g.featuredHelp}</span>
          </span>
        </label>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={values.published} onChange={(event) => set("published", event.target.checked)} className="size-4 accent-navy" />
          <span className="font-semibold text-navy">{c.publish}</span>
        </label>
        <FormFooter busy={busy} error={error} onCancel={onCancel} labels={labels} />
      </form>
    </Card>
  );
}

const body = (values: Values) => ({ mediaId: values.image!.id, category: values.category, serviceKey: values.serviceKey || null, focusX: values.focusX, focusY: values.focusY, caption: cleanTexts(values.caption), featured: values.featured, published: values.published });

/** Gallery photos: add, edit, show or hide, reorder, delete. The public gallery and the home strip show the published ones, in this order. */
export function GalleryManager({ labels, initial }: { labels: WebsiteLabels; initial: GalleryItem[] }) {
  const g = labels.website.gallery;
  const c = labels.website.common;
  const content = useContent<GalleryItem>(initial, "gallery", labels);
  const [mode, setMode] = useState<"add" | string | null>(null);
  const busy = content.busy !== null;

  return (
    <div className="grid grid-cols-1 gap-4">
      <ListHeader title={g.title} count={content.items.length} adding={mode === "add"} onAdd={() => { content.setError(undefined); setMode("add"); }} addLabel={g.add} />
      {mode === "add" && (
        <GalleryForm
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
        {content.items.map((item, index) => {
          const title = item.caption.en;
          return (
            <li key={item.id}>
              {mode === item.id ? (
                <GalleryForm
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
                  thumb={<Image src={pictureUrl(item.image.key)} alt="" width={96} height={96} unoptimized className="size-20 shrink-0 rounded-xl object-cover sm:size-24" style={{ objectPosition: `${item.focusX}% ${item.focusY}%` }} />}
                  title={title}
                  lines={[g.categories[item.category]]}
                  chips={
                    <>
                      <PublishChip published={item.published} labels={labels} />
                      {item.featured && (
                        <Chip tone="info" Icon={Star}>
                          {g.featured}
                        </Chip>
                      )}
                    </>
                  }
                  actions={
                    <ItemActions
                      labels={labels}
                      name={title}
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
          );
        })}
      </ul>
    </div>
  );
}
