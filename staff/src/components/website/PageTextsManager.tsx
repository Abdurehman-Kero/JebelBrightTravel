"use client";

import { useState, type FormEvent } from "react";
import { ChevronDown, LoaderCircle } from "lucide-react";
import { requestJson, websiteErrorMessage } from "@/components/auth/api";
import { buttonPrimary } from "@/components/staff/styles";
import { fmt } from "@/i18n/format";
import { changedTexts, missingEnglish } from "./page-text-changes";
import { TextFields } from "./TextFields";
import { emptyTexts, type PageTextEntry, type PageTextField, type PageTextGroup, type Texts, type WebsiteLabels } from "./types";

type Saved = Record<string, Texts | null>;

/** One group of texts (a section of a page, or one legal page): all its boxes and one Save button for the ones that changed. */
function GroupForm({ group, labels, saved, onSaved }: { group: PageTextGroup; labels: WebsiteLabels; saved: Saved; onSaved: (key: string, value: Texts | null) => void }) {
  const t = labels.website.texts;
  const c = labels.website.common;
  const legal = group.page === "legal";
  const keys = group.fields.map((field) => field.key);
  const [values, setValues] = useState<Record<string, Texts>>(() => Object.fromEntries(keys.map((key) => [key, { ...emptyTexts(), ...(saved[key] ?? {}) }])));
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();

  const label = (field: PageTextField) => {
    const kind = t.kinds[field.kind];
    return field.item !== undefined && group.itemLabel ? `${fmt(t[group.itemLabel], { n: field.item })}: ${kind}` : kind;
  };

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const missing = missingEnglish(keys, values, legal);
    setProblems(missing);
    setMessage(undefined);
    if (missing.length > 0) return;
    const changes = changedTexts(keys, values, saved);
    if (changes.length === 0) return setMessage({ ok: true, text: t.nothing });
    setBusy(true);
    let done = 0;
    for (const change of changes) {
      const result = await requestJson<{ value: Texts | null }>("PUT", `/api/staff/admin/website/texts/${change.key}`, { value: change.value });
      if (result.kind !== "ok") {
        setBusy(false);
        return setMessage({ ok: false, text: websiteErrorMessage(result, labels) });
      }
      onSaved(change.key, result.data.value);
      done++;
    }
    setBusy(false);
    setMessage({ ok: true, text: fmt(t.savedCount, { n: done }) });
  }

  return (
    <form onSubmit={save} noValidate className="grid grid-cols-1 gap-6 border-t border-line p-4 sm:p-6">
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
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={buttonPrimary}>
          {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
          {busy ? c.saving : t.save}
        </button>
        {message && (
          <p role={message.ok ? "status" : "alert"} className={`text-sm font-medium ${message.ok ? "text-success" : "text-danger"}`}>
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}

/**
 * The texts of the website that are words rather than lists: the home page's About, "why us" and "how it works", the About page, and
 * the three legal pages. They start as the website's own wording (in six languages) and staff edit them here; a group opens like a
 * drawer (a plain `<details>`) with all its texts and one Save.
 */
export function PageTextsManager({ labels, groups, initial }: { labels: WebsiteLabels; groups: readonly PageTextGroup[]; initial: PageTextEntry[] }) {
  const t = labels.website.texts;
  const [saved, setSaved] = useState<Saved>(() => Object.fromEntries(initial.map((entry) => [entry.key, entry.value])));
  const onSaved = (key: string, value: Texts | null) => setSaved((current) => ({ ...current, [key]: value }));

  return (
    <div className="grid grid-cols-1 gap-4">
      {groups.map((group) => {
        const written = group.fields.filter((field) => saved[field.key]).length;
        return (
          <details key={group.id} className="group rounded-2xl bg-white shadow-card ring-1 ring-line">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <span className="block text-lg font-bold text-navy">{t.groups[group.id as keyof typeof t.groups]}</span>
                <span className="block text-sm text-ink-muted">{group.page === "legal" ? (written > 0 ? t.legalWritten : t.legalEmpty) : fmt(t.textsCount, { n: group.fields.length })}</span>
              </span>
              <ChevronDown className="size-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <GroupForm group={group} labels={labels} saved={saved} onSaved={onSaved} />
          </details>
        );
      })}
    </div>
  );
}
