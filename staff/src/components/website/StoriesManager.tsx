"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { MessageSquareQuote, Play } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Field, fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { fmt } from "@/i18n/format";
import { FormFooter, ItemActions, ItemCard, ListError, ListHeader, PublishChip } from "./Controls";
import { PictureField } from "./PictureField";
import { TextFields } from "./TextFields";
import { cleanTexts, emptyTexts, pictureUrl, serviceKeys, serviceLabelKey, type Img, type ServiceKey, type StoryItem, type Texts, type WebsiteLabels } from "./types";
import { useContent } from "./useContent";
import { GetCoverButton } from "./GetCoverButton";
import { coverHelpFor, VideoLinkField } from "./VideoLinkField";
import { linkKind } from "./video-link-kind";

type Values = { name: string; serviceKey: ServiceKey | ""; quote: Texts; detail: Texts; link: string; duration: string; cover: Img | null; consent: boolean; published: boolean };
const blank = (): Values => ({ name: "", serviceKey: "umrah", quote: emptyTexts(), detail: emptyTexts(), link: "", duration: "", cover: null, consent: false, published: false });
const fromItem = (item: StoryItem): Values => ({
  name: item.name,
  serviceKey: item.serviceKey ?? "",
  quote: { ...item.text },
  detail: item.detail ? { ...item.detail } : emptyTexts(),
  link: item.video?.url ?? "",
  duration: item.duration ?? "",
  cover: item.cover,
  consent: item.consentGiven,
  published: item.published,
});

function StoryForm({ labels, initial, busy, error, onSubmit, onCancel }: { labels: WebsiteLabels; initial?: StoryItem; busy: boolean; error?: string; onSubmit: (values: Values) => void; onCancel: () => void }) {
  const s = labels.website.stories;
  const c = labels.website.common;
  const e = labels.website.errors;
  const [values, setValues] = useState<Values>(initial ? fromItem(initial) : blank());
  const [problem, setProblem] = useState<{ name?: string; quote?: string; link?: string; consent?: string }>({});
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));
  const id = initial?.id ?? "new";
  const { kind } = linkKind(values.link);

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = {
      name: values.name.trim().length >= 2 ? undefined : e.name,
      quote: values.quote.en.trim() ? undefined : e.english,
      link: kind === "invalid" ? e.videoLink : undefined, // the video is optional: empty is fine

      consent: values.published && !values.consent ? e.needs_consent : undefined,
    };
    setProblem(next);
    if (Object.values(next).some(Boolean)) return;
    onSubmit(values);
  }

  return (
    <Card className="p-4 sm:p-6">
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
        <h3 className="text-lg font-bold text-navy">{initial ? c.edit : s.add}</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`name-${id}`} label={s.name} error={problem.name}>
            <input id={`name-${id}`} autoComplete="off" value={values.name} onChange={(event) => set("name", event.target.value)} aria-invalid={problem.name ? true : undefined} className={`${fieldClass} h-12`} />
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
        </div>
        <TextFields id={`quote-${id}`} label={s.quote} value={values.quote} onChange={(quote) => set("quote", quote)} labels={labels} rows={3} error={problem.quote} />
        <div>
          <TextFields id={`detail-${id}`} label={s.detail} value={values.detail} onChange={(detail) => set("detail", detail)} labels={labels} />
          <p className="mt-1 text-sm text-ink-muted">{s.detailHelp}</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <VideoLinkField
            id={`link-${id}`}
            value={values.link}
            onChange={(link) => {
              set("link", link);
              setProblem((current) => ({ ...current, link: undefined })); // the mistake is gone as soon as the link is changed
            }}
            error={problem.link}
            labels={labels}
          />
          <Field id={`duration-${id}`} label={c.length} help={c.lengthHelp}>
            <input id={`duration-${id}`} dir="ltr" maxLength={12} value={values.duration} onChange={(event) => set("duration", event.target.value)} className={`${fieldClass} h-12 text-start`} />
          </Field>
        </div>
        {values.link.trim() && <PictureField label={c.cover} help={coverHelpFor(kind, labels)} image={values.cover} onChange={(cover) => set("cover", cover)} labels={labels} />}
        <label className="flex min-h-11 items-start gap-3">
          <input type="checkbox" checked={values.consent} onChange={(event) => set("consent", event.target.checked)} className="mt-1 size-4 accent-navy" />
          <span>
            <span className="font-semibold text-navy">{s.consent}</span>
            <span className="block text-sm text-ink-muted">{s.consentHelp}</span>
            {problem.consent && (
              <span role="alert" className="block text-sm font-medium text-danger">
                {problem.consent}
              </span>
            )}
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

/** What to send; the cover only when someone chose one (otherwise the API fetches the cover of a new or changed YouTube link itself). */
const body = (values: Values, initial?: StoryItem) => ({
  name: values.name.trim(),
  serviceKey: values.serviceKey || null,
  text: cleanTexts(values.quote),
  detail: values.detail.en.trim() ? cleanTexts(values.detail) : null,
  link: values.link.trim() || null,
  duration: values.duration.trim() || null,
  consentGiven: values.consent,
  published: values.published,
  ...(values.cover && values.cover.id !== initial?.cover?.id ? { coverId: values.cover.id } : {}),
});

/** Traveler stories: an interview video and/or a quote, shown only with the traveler's consent. The home page's story player shows those with a video. */
export function StoriesManager({ labels, initial }: { labels: WebsiteLabels; initial: StoryItem[] }) {
  const s = labels.website.stories;
  const c = labels.website.common;
  const content = useContent<StoryItem>(initial, "stories", labels);
  const [mode, setMode] = useState<"add" | string | null>(null);
  const busy = content.busy !== null;

  return (
    <div className="grid grid-cols-1 gap-4">
      <ListHeader title={s.title} count={content.items.length} adding={mode === "add"} onAdd={() => { content.setError(undefined); setMode("add"); }} addLabel={s.add} />
      {mode === "add" && (
        <StoryForm labels={labels} busy={content.busy === "create"} error={content.error} onCancel={() => setMode(null)} onSubmit={async (values) => { if (await content.create(body(values))) setMode(null); }} />
      )}
      {mode !== "add" && <ListError message={content.error} />}
      {content.items.length === 0 && mode !== "add" && <p className="text-ink-muted">{c.empty}</p>}
      <ul className="grid grid-cols-1 gap-3">
        {content.items.map((item, index) => (
          <li key={item.id}>
            {mode === item.id ? (
              <StoryForm labels={labels} initial={item} busy={content.busy === item.id} error={content.error} onCancel={() => setMode(null)} onSubmit={async (values) => { if (await content.update(item.id, body(values, item))) setMode(null); }} />
            ) : (
              <ItemCard
                thumb={
                  <span className="relative grid grid-cols-1 size-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-navy text-white sm:size-24">
                    {item.cover ? <Image src={pictureUrl(item.cover.key)} alt="" width={96} height={96} unoptimized className="size-full object-cover" /> : null}
                    {item.video ? <Play className="absolute size-7 drop-shadow" aria-hidden="true" /> : <MessageSquareQuote className="size-7 opacity-80" aria-hidden="true" />}
                  </span>
                }
                title={item.name}
                lines={[item.text.en, ...(item.detail?.en ? [item.detail.en] : [])]}
                chips={
                  <>
                    <PublishChip published={item.published} labels={labels} />
                    <Chip tone={item.video ? "info" : "neutral"}>{item.video ? fmt(s.withVideo, { platform: item.video.platform }) : s.quoteOnly}</Chip>
                    {item.video && !item.cover && <Chip tone="warning">{labels.website.link.noCover}</Chip>}
                    {!item.consentGiven && <Chip tone="warning">{s.consent}</Chip>}
                  </>
                }
                actions={
                  <>
                    <GetCoverButton video={item.video} cover={item.cover} working={content.busy === item.id} disabled={busy} onClick={() => { content.setError(undefined); void content.act(item.id, "cover"); }} labels={labels} />
                    <ItemActions
                      labels={labels}
                      name={item.name}
                      published={item.published}
                      busy={busy}
                      index={index}
                      count={content.items.length}
                      onEdit={() => { content.setError(undefined); setMode(item.id); }}
                      onPublish={() => void content.update(item.id, { published: !item.published })}
                      onMove={(direction) => void content.move(item.id, direction)}
                      onDelete={() => void content.remove(item.id)}
                    />
                  </>
                }
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
