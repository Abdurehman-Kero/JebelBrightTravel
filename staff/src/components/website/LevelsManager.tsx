"use client";

import { useState, type FormEvent } from "react";
import { Card } from "@/components/ui/primitives";
import { fmt } from "@/i18n/format";
import { FormFooter, ItemActions, ItemCard, ListError, ListHeader, PublishChip } from "./Controls";
import { TextFields } from "./TextFields";
import { cleanTexts, emptyTexts, type LevelItem, type Texts, type WebsiteLabels } from "./types";
import { useContent } from "./useContent";

type Values = { title: Texts; published: boolean };

function LevelForm({ labels, initial, busy, error, onSubmit, onCancel }: { labels: WebsiteLabels; initial?: LevelItem; busy: boolean; error?: string; onSubmit: (values: Values) => void; onCancel: () => void }) {
  const l = labels.website.levels;
  const c = labels.website.common;
  const [values, setValues] = useState<Values>(initial ? { title: { ...initial.title }, published: initial.published } : { title: emptyTexts(), published: true });
  const [problem, setProblem] = useState<string>();
  const id = initial?.id ?? "new";

  function submit(event: FormEvent) {
    event.preventDefault();
    const missing = values.title.en.trim() ? undefined : labels.website.errors.english;
    setProblem(missing);
    if (!missing) onSubmit(values);
  }

  return (
    <Card className="p-4 sm:p-6">
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
        <h3 className="text-lg font-bold text-navy">{initial ? c.edit : l.add}</h3>
        <div>
          <TextFields id={`level-${id}`} label={l.name} value={values.title} onChange={(title) => setValues((current) => ({ ...current, title }))} labels={labels} error={problem} />
          <p className="mt-1 text-sm text-ink-muted">{l.nameHelp}</p>
        </div>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={values.published} onChange={(event) => setValues((current) => ({ ...current, published: event.target.checked }))} className="size-4 accent-navy" />
          <span className="font-semibold text-navy">{c.publish}</span>
        </label>
        <FormFooter busy={busy} error={error} onCancel={onCancel} labels={labels} />
      </form>
    </Card>
  );
}

const body = (values: Values) => ({ title: cleanTexts(values.title), published: values.published });

/**
 * The levels of Umrah (Economy, Standard, Ramadan...). A departure always belongs to one, and the website shows its name on the
 * departure card. Hiding a level hides all its departures; a level that has departures cannot be deleted.
 */
export function LevelsManager({ labels, initial }: { labels: WebsiteLabels; initial: LevelItem[] }) {
  const l = labels.website.levels;
  const c = labels.website.common;
  const content = useContent<LevelItem>(initial, "levels", labels);
  const [mode, setMode] = useState<"add" | string | null>(null);
  const busy = content.busy !== null;

  return (
    <div className="grid grid-cols-1 gap-4">
      <ListHeader title={l.title} count={content.items.length} adding={mode === "add"} onAdd={() => { content.setError(undefined); setMode("add"); }} addLabel={l.add} />
      {mode === "add" && (
        <LevelForm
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
              <LevelForm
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
                title={item.title.en}
                lines={[fmt(l.departures, { n: item.departureCount })]}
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
