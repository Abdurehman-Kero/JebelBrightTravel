"use client";

import Image from "next/image";
import { useState } from "react";
import { fmt } from "@/i18n/format";
import { EditorWindow } from "./EditorWindow";
import { ItemActions, ItemCard, ListError, ListHeader, PublishChip } from "./Controls";
import { TourForm } from "./TourForm";
import { tourBody } from "./tour-values";
import { pictureUrl, type TourItem, type WebsiteLabels } from "./types";
import { useContent } from "./useContent";

/** The tour packages inside Ethiopia, in the order the website shows them. The other places are in `TourPlaces`. */
export function ToursManager({ labels, initial }: { labels: WebsiteLabels; initial: TourItem[] }) {
  const t = labels.website.tours;
  const c = labels.website.common;
  const content = useContent<TourItem>(initial, "tours", labels);
  const [mode, setMode] = useState<"add" | string | null>(null);
  const busy = content.busy !== null;

  return (
    <div className="grid grid-cols-1 gap-4">
      <ListHeader title={t.title} count={content.items.length} onAdd={() => { content.setError(undefined); setMode("add"); }} addLabel={t.add} />
      {mode === null && <ListError message={content.error} />}
      {content.items.length === 0 && <p className="text-ink-muted">{c.empty}</p>}
      <ul className="grid grid-cols-1 gap-3">
        {content.items.map((item, index) => (
          <li key={item.id}>
            <ItemCard
              thumb={item.photo ? <Image src={pictureUrl(item.photo.key)} alt="" width={96} height={96} unoptimized className="size-20 shrink-0 rounded-xl object-cover sm:size-24" style={{ objectPosition: `${item.focusX}% ${item.focusY}%` }} /> : undefined}
              title={item.title.en}
              lines={[item.category?.en, item.days !== null ? fmt(t.daysLine, { n: item.days }) : undefined, item.photo ? undefined : t.noPhoto].filter((line): line is string => Boolean(line))}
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
          </li>
        ))}
      </ul>
      <EditorWindow mode={mode} items={content.items} addTitle={t.add} nameOf={(item) => item.title.en} labels={labels} busy={busy} onClose={() => setMode(null)}>
        {(item) => (
          <TourForm
            labels={labels}
            initial={item}
            busy={busy}
            error={content.error}
            onCancel={() => setMode(null)}
            onSubmit={async (values) => {
              if (item ? await content.update(item.id, tourBody(values)) : await content.create(tourBody(values))) setMode(null);
            }}
          />
        )}
      </EditorWindow>
    </div>
  );
}
