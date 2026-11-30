"use client";

import { useState, type FormEvent } from "react";
import { Field, fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { FormFooter, ItemActions, ItemCard, ListError, ListHeader, PublishChip } from "./Controls";
import { TextFields } from "./TextFields";
import { cleanTexts, emptyTexts, faqTopics, type FaqItem, type FaqTopic, type Texts, type WebsiteLabels } from "./types";
import { useContent } from "./useContent";

type Values = { topic: FaqTopic; question: Texts; answer: Texts; published: boolean };
const blank = (topic: FaqTopic): Values => ({ topic, question: emptyTexts(), answer: emptyTexts(), published: true });
const fromItem = (item: FaqItem): Values => ({ topic: item.topic, question: { ...item.question }, answer: { ...item.answer }, published: item.published });
/** The first part of an answer, so a long list stays easy to scan. */
const excerpt = (text: string, max = 150) => (text.length > max ? `${text.slice(0, max).trimEnd()}…` : text);

function FaqForm({ labels, initial, startTopic, busy, error, onSubmit, onCancel }: { labels: WebsiteLabels; initial?: FaqItem; startTopic: FaqTopic; busy: boolean; error?: string; onSubmit: (values: Values) => void; onCancel: () => void }) {
  const f = labels.website.faq;
  const c = labels.website.common;
  const e = labels.website.errors;
  const [values, setValues] = useState<Values>(initial ? fromItem(initial) : blank(startTopic));
  const [problem, setProblem] = useState<{ question?: string; answer?: string }>({});
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));
  const id = initial?.id ?? "new";

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = { question: values.question.en.trim() ? undefined : e.english, answer: values.answer.en.trim() ? undefined : e.english };
    setProblem(next);
    if (Object.values(next).some(Boolean)) return;
    onSubmit(values);
  }

  return (
    <Card className="p-4 sm:p-6">
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
        <h3 className="text-lg font-bold text-navy">{initial ? c.edit : f.add}</h3>
        <Field id={`topic-${id}`} label={f.topic} help={f.topicHelp}>
          <select id={`topic-${id}`} value={values.topic} onChange={(event) => set("topic", event.target.value as FaqTopic)} className={`${fieldClass} h-12`}>
            {faqTopics.map((topic) => (
              <option key={topic} value={topic}>
                {f.topics[topic]}
              </option>
            ))}
          </select>
        </Field>
        <TextFields id={`question-${id}`} label={f.question} value={values.question} onChange={(question) => set("question", question)} labels={labels} rows={2} error={problem.question} />
        <div>
          <TextFields id={`answer-${id}`} label={f.answer} value={values.answer} onChange={(answer) => set("answer", answer)} labels={labels} rows={5} error={problem.answer} />
          <p className="mt-1 text-sm text-ink-muted">{f.noPrices}</p>
        </div>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={values.published} onChange={(event) => set("published", event.target.checked)} className="size-4 accent-navy" />
          <span className="font-semibold text-navy">{c.publish}</span>
        </label>
        <FormFooter busy={busy} error={error} onCancel={onCancel} labels={labels} />
      </form>
    </Card>
  );
}

const body = (values: Values) => ({ topic: values.topic, question: cleanTexts(values.question), answer: cleanTexts(values.answer), published: values.published });

/**
 * The questions and answers of the website: the FAQ page lists every topic, each service page shows its own topic, and the
 * first five general questions also feed the home page. A topic row filters the list; the order of a topic is changed with the
 * arrows (a question moves only among the questions of its topic).
 */
export function FaqManager({ labels, initial }: { labels: WebsiteLabels; initial: FaqItem[] }) {
  const f = labels.website.faq;
  const c = labels.website.common;
  const content = useContent<FaqItem>(initial, "faq", labels, (item) => item.topic);
  const [mode, setMode] = useState<"add" | string | null>(null);
  const [filter, setFilter] = useState<FaqTopic | "all">("all");
  const busy = content.busy !== null;
  const shownTopics = filter === "all" ? faqTopics : [filter];
  const countOf = (topic: FaqTopic) => content.items.filter((item) => item.topic === topic).length;
  const pill = (active: boolean) =>
    `inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ring-1 ring-inset transition-colors ${active ? "bg-navy text-white ring-navy" : "bg-white text-navy ring-line hover:bg-surface"}`;

  return (
    <div className="grid grid-cols-1 gap-4">
      <ListHeader title={f.title} count={content.items.length} adding={mode === "add"} onAdd={() => { content.setError(undefined); setMode("add"); }} addLabel={f.add} />
      {mode === "add" && (
        <FaqForm
          labels={labels}
          startTopic={filter === "all" ? "general" : filter}
          busy={content.busy === "create"}
          error={content.error}
          onCancel={() => setMode(null)}
          onSubmit={async (values) => {
            if (await content.create(body(values))) {
              setMode(null);
              setFilter(values.topic); // show where it went
            }
          }}
        />
      )}
      {mode !== "add" && <ListError message={content.error} />}

      <div role="group" aria-label={f.topic} className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")} className={pill(filter === "all")}>
          {f.all} ({content.items.length})
        </button>
        {faqTopics.map((topic) => (
          <button key={topic} type="button" aria-pressed={filter === topic} onClick={() => setFilter(topic)} className={pill(filter === topic)}>
            {f.topics[topic]} ({countOf(topic)})
          </button>
        ))}
      </div>

      {content.items.length === 0 && mode !== "add" && <p className="text-ink-muted">{c.empty}</p>}
      {shownTopics.map((topic) => {
        const list = content.items.filter((item) => item.topic === topic);
        if (filter === "all" && list.length === 0) return null;
        return (
          <section key={topic} aria-labelledby={`faq-topic-${topic}`} className="grid grid-cols-1 gap-3">
            <h3 id={`faq-topic-${topic}`} className="text-base font-bold text-navy">
              {f.topics[topic]} <span className="font-medium text-ink-muted">({list.length})</span>
            </h3>
            {topic === "general" && list.length > 0 && <p className="-mt-1 text-sm text-ink-muted">{f.homeNote}</p>}
            {list.length === 0 && <p className="text-sm text-ink-muted">{f.emptyTopic}</p>}
            <ul className="grid grid-cols-1 gap-3">
              {list.map((item, index) => (
                <li key={item.id}>
                  {mode === item.id ? (
                    <FaqForm
                      labels={labels}
                      initial={item}
                      startTopic={item.topic}
                      busy={content.busy === item.id}
                      error={content.error}
                      onCancel={() => setMode(null)}
                      onSubmit={async (values) => {
                        if (await content.update(item.id, body(values), values.topic !== item.topic)) {
                          setMode(null);
                          if (filter !== "all") setFilter(values.topic); // follow the question to its new topic
                        }
                      }}
                    />
                  ) : (
                    <ItemCard
                      title={item.question.en}
                      lines={[excerpt(item.answer.en)]}
                      chips={<PublishChip published={item.published} labels={labels} />}
                      actions={
                        <ItemActions
                          labels={labels}
                          name={item.question.en}
                          published={item.published}
                          busy={busy}
                          index={index}
                          count={list.length}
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
          </section>
        );
      })}
    </div>
  );
}
