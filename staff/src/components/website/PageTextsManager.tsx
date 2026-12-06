"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Pencil } from "lucide-react";
import { requestJson, websiteErrorMessage } from "@/components/auth/api";
import { FormWindow } from "@/components/ui/FormWindow";
import { fmt } from "@/i18n/format";
import { FormFooter } from "./Controls";
import { changedTexts, missingEnglish } from "./page-text-changes";
import { TextFields } from "./TextFields";
import { emptyTexts, type PageTextEntry, type PageTextField, type PageTextGroup, type Texts, type WebsiteLabels } from "./types";

type Saved = Record<string, Texts | null>;

type FormProps = { group: PageTextGroup; labels: WebsiteLabels; saved: Saved; onSaved: (key: string, value: Texts | null) => void; /** Closes the window; `done` texts were saved. */ onClose: (done: number) => void };

/** One group of texts (a section of a page, or one legal page) in its window: all its boxes and one Save button for the ones that changed. */
function GroupWindow({ group, labels, saved, onSaved, onClose }: FormProps) {
  const t = labels.website.texts;
  const c = labels.website.common;
  const legal = group.page === "legal";
  const keys = group.fields.map((field) => field.key);
  const [values, setValues] = useState<Record<string, Texts>>(() => Object.fromEntries(keys.map((key) => [key, { ...emptyTexts(), ...(saved[key] ?? {}) }])));
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();

  const label = (field: PageTextField) => {
    const kind = t.kinds[field.kind];
    return field.item !== undefined && group.itemLabel ? `${fmt(t[group.itemLabel], { n: field.item })}: ${kind}` : kind;
  };

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const missing = missingEnglish(keys, values, legal);
    setProblems(missing);
    setFailure(undefined);
    if (missing.length > 0) return;
    const changes = changedTexts(keys, values, saved);
    setBusy(true);
    let done = 0;
    for (const change of changes) {
      const result = await requestJson<{ value: Texts | null }>("PUT", `/api/staff/admin/website/texts/${change.key}`, { value: change.value });
      if (result.kind !== "ok") {
        setBusy(false);
        return setFailure(websiteErrorMessage(result, labels));
      }
      onSaved(change.key, result.data.value);
      done++;
    }
    onClose(done);
  }

  return (
    <FormWindow title={t.groups[group.id as keyof typeof t.groups]} closeLabel={c.cancel} busy={busy} onClose={() => onClose(0)}>
      <form onSubmit={save} noValidate className="grid grid-cols-1 gap-6">
        {group.page === "about" && <p className="text-sm text-ink-muted">{t.aboutStory}</p>}
        {legal && <p className="text-sm text-ink-muted">{t.legalHelp}</p>}
        {group.fields.map((field) => (
          <div key={field.key}>
            <TextFields
              id={`text-${field.key}`}
              label={label(field)}
              value={values[field.key]}
              onChange={(next) => setValues((current) => ({ ...current, [field.key]: next }))}
              labels={labels}
              rows={field.rows}
              error={problems.includes(field.key) ? labels.website.errors.english : undefined}
            />
            {field.accent && <p className="mt-1 text-sm text-ink-muted">{t.accentHelp}</p>}
          </div>
        ))}
        <FormFooter busy={busy} error={failure} onCancel={() => onClose(0)} labels={labels} submitLabel={t.save} />
      </form>
    </FormWindow>
  );
}

/**
 * The texts of the website that are words rather than lists: the home page's About, "why us" and "how it works", the About page, and
 * the three legal pages. They start as the website's own wording (in six languages) and staff edit them here; a group opens in a window
 * with all its texts and one Save.
 */
export function PageTextsManager({ labels, groups, initial }: { labels: WebsiteLabels; groups: readonly PageTextGroup[]; initial: PageTextEntry[] }) {
  const t = labels.website.texts;
  const [saved, setSaved] = useState<Saved>(() => Object.fromEntries(initial.map((entry) => [entry.key, entry.value])));
  const [open, setOpen] = useState<PageTextGroup>();
  const [note, setNote] = useState<string>();
  const router = useRouter();
  const onSaved = (key: string, value: Texts | null) => setSaved((current) => ({ ...current, [key]: value }));

  function close(done: number) {
    setOpen(undefined);
    if (done === 0) return;
    setNote(fmt(t.savedCount, { n: done }));
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {note && (
        <p role="status" className="text-sm font-semibold text-success">
          {note}
        </p>
      )}
      <ul className="grid grid-cols-1 gap-3">
        {groups.map((group) => {
          const written = group.fields.filter((field) => saved[field.key]).length;
          return (
            <li key={group.id}>
              <button type="button" aria-haspopup="dialog" onClick={() => { setNote(undefined); setOpen(group); }} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl bg-white p-4 text-start shadow-card ring-1 ring-line hover:ring-royal/40 sm:p-5">
                <span className="min-w-0">
                  <span className="block text-lg font-bold text-navy">{t.groups[group.id as keyof typeof t.groups]}</span>
                  <span className="block text-sm text-ink-muted">{group.page === "legal" ? (written > 0 ? t.legalWritten : t.legalEmpty) : fmt(t.textsCount, { n: group.fields.length })}</span>
                </span>
                <Pencil className="size-5 shrink-0 text-ink-muted" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      {open && <GroupWindow key={open.id} group={open} labels={labels} saved={saved} onSaved={onSaved} onClose={close} />}
    </div>
  );
}
