"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { ExternalLink, Play } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Field, fieldClass } from "@/components/ui/Field";
import { fmt } from "@/i18n/format";
import { Card } from "@/components/ui/primitives";
import { FormFooter, ItemActions, ItemCard, ListError, ListHeader, PublishChip } from "./Controls";
import { PictureField } from "./PictureField";
import { TextFields } from "./TextFields";
import { cleanTexts, emptyTexts, pictureUrl, videoCategories, type Img, type Texts, type VideoCategory, type VideoItem, type WebsiteLabels } from "./types";
import { useContent } from "./useContent";
import { GetCoverButton } from "./GetCoverButton";
import { coverHelpFor, VideoLinkField } from "./VideoLinkField";
import { linkKind } from "./video-link-kind";

type Values = { link: string; category: VideoCategory; duration: string; title: Texts; cover: Img | null; published: boolean };
const blank = (): Values => ({ link: "", category: "umrah", duration: "", title: emptyTexts(), cover: null, published: true });
const fromItem = (item: VideoItem): Values => ({ link: item.video.url, category: item.category, duration: item.duration ?? "", title: { ...item.title }, cover: item.cover, published: item.published });

function VideoForm({ labels, initial, busy, error, onSubmit, onCancel }: { labels: WebsiteLabels; initial?: VideoItem; busy: boolean; error?: string; onSubmit: (values: Values) => void; onCancel: () => void }) {
  const v = labels.website.videos;
  const c = labels.website.common;
  const e = labels.website.errors;
  const [values, setValues] = useState<Values>(initial ? fromItem(initial) : blank());
  const [problem, setProblem] = useState<{ link?: string; title?: string }>({});
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));
  const id = initial?.id ?? "new";
  const { kind } = linkKind(values.link);

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = { link: kind === "empty" || kind === "invalid" ? e.videoLink : undefined, title: values.title.en.trim() ? undefined : e.english };
    setProblem(next);
    if (next.link || next.title) return;
    onSubmit(values);
  }

  return (
    <Card className="p-4 sm:p-6">
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5">
        <h3 className="text-lg font-bold text-navy">{initial ? c.edit : v.add}</h3>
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
        <TextFields id={`title-${id}`} label={v.videoTitle} value={values.title} onChange={(title) => set("title", title)} labels={labels} error={problem.title} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`category-${id}`} label={v.category}>
            <select id={`category-${id}`} value={values.category} onChange={(event) => set("category", event.target.value as VideoCategory)} className={`${fieldClass} h-12`}>
              {videoCategories.map((category) => (
                <option key={category} value={category}>
                  {v.categories[category]}
                </option>
              ))}
            </select>
          </Field>
          <Field id={`duration-${id}`} label={c.length} help={c.lengthHelp}>
            <input id={`duration-${id}`} dir="ltr" maxLength={12} value={values.duration} onChange={(event) => set("duration", event.target.value)} className={`${fieldClass} h-12 text-start`} />
          </Field>
        </div>
        <PictureField label={c.cover} help={coverHelpFor(kind, labels)} image={values.cover} onChange={(cover) => set("cover", cover)} labels={labels} />
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={values.published} onChange={(event) => set("published", event.target.checked)} className="size-4 accent-navy" />
          <span className="font-semibold text-navy">{c.publish}</span>
        </label>
        <FormFooter busy={busy} error={error} onCancel={onCancel} labels={labels} />
      </form>
    </Card>
  );
}

/** What to send. The cover is sent only when someone chose one: otherwise the API fetches the cover of a new or changed YouTube link itself. */
const body = (values: Values, initial?: VideoItem) => ({
  link: values.link.trim(),
  category: values.category,
  duration: values.duration.trim() || null,
  title: cleanTexts(values.title),
  published: values.published,
  ...(values.cover && values.cover.id !== initial?.cover?.id ? { coverId: values.cover.id } : {}),
});

/** Trip videos of the home page and the gallery page: a YouTube or TikTok link (they play on the website) or any other link (it opens there), a cover kept on our server, a title in each language. */
export function VideosManager({ labels, initial }: { labels: WebsiteLabels; initial: VideoItem[] }) {
  const v = labels.website.videos;
  const c = labels.website.common;
  const content = useContent<VideoItem>(initial, "videos", labels);
  const [mode, setMode] = useState<"add" | string | null>(null);
  const busy = content.busy !== null;

  return (
    <div className="grid grid-cols-1 gap-4">
      <ListHeader title={v.title} count={content.items.length} adding={mode === "add"} onAdd={() => { content.setError(undefined); setMode("add"); }} addLabel={v.add} />
      {mode === "add" && (
        <VideoForm labels={labels} busy={content.busy === "create"} error={content.error} onCancel={() => setMode(null)} onSubmit={async (values) => { if (await content.create(body(values))) setMode(null); }} />
      )}
      {mode !== "add" && <ListError message={content.error} />}
      {content.items.length === 0 && mode !== "add" && <p className="text-ink-muted">{c.empty}</p>}
      <ul className="grid grid-cols-1 gap-3">
        {content.items.map((item, index) => (
          <li key={item.id}>
            {mode === item.id ? (
              <VideoForm labels={labels} initial={item} busy={content.busy === item.id} error={content.error} onCancel={() => setMode(null)} onSubmit={async (values) => { if (await content.update(item.id, body(values, item))) setMode(null); }} />
            ) : (
              <ItemCard
                thumb={
                  <span className="relative grid grid-cols-1 size-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-navy text-white sm:size-24">
                    {item.cover ? <Image src={pictureUrl(item.cover.key)} alt="" width={96} height={96} unoptimized className="size-full object-cover" /> : null}
                    <Play className="absolute size-7 drop-shadow" aria-hidden="true" />
                  </span>
                }
                title={item.title.en}
                lines={[item.duration ? `${v.categories[item.category]} · ${item.duration}` : v.categories[item.category]]}
                chips={
                  <>
                    <PublishChip published={item.published} labels={labels} />
                    <a href={item.video.url} target="_blank" rel="noopener noreferrer" aria-label={fmt(labels.website.link.open, { platform: item.video.platform })} className="inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-sky-700 hover:underline" dir="ltr">
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      {item.video.platform}
                    </a>
                    {item.video.provider === "link" && <Chip tone="neutral">{labels.website.link.opensThere}</Chip>}
                    {!item.cover && <Chip tone="warning">{labels.website.link.noCover}</Chip>}
                  </>
                }
                actions={
                  <>
                    <GetCoverButton video={item.video} cover={item.cover} working={content.busy === item.id} disabled={busy} onClick={() => { content.setError(undefined); void content.act(item.id, "cover"); }} labels={labels} />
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
