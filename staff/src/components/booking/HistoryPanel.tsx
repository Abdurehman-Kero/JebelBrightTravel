import { useState, type FormEvent } from "react";
import { Plus, UserRound } from "lucide-react";
import type { BookingDetail } from "@/components/bookings/types";
import { minutesSinceIso } from "@/components/office/format";
import { Field, fieldClass } from "@/components/ui/Field";
import { FormWindow, windowFooter } from "@/components/ui/FormWindow";
import { Avatar, Card } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import { ago } from "@/i18n/time";
import { historyText } from "./historyText";
import type { BookingLabels } from "./labels";

type Props = {
  booking: BookingDetail;
  labels: BookingLabels;
  locale: Locale;
  busy: boolean;
  /** Why the last try was not saved. */
  problem?: string;
  /** Called when the window opens, so an old error is not shown in it. */
  onOpen: () => void;
  onAdd: (kind: "note" | "call", text: string) => Promise<boolean>;
  className?: string;
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

type NoteProps = Pick<Props, "labels" | "busy" | "problem" | "onAdd"> & { onClose: () => void };

/** A note for colleagues, or what was said on a call. */
function NoteWindow({ labels, busy, problem, onAdd, onClose }: NoteProps) {
  const h = labels.booking.history;
  const [kind, setKind] = useState<"note" | "call">("note");
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) {
      setError(h.required);
      document.getElementById("hist-text")?.focus();
      return;
    }
    if (await onAdd(kind, text.trim())) onClose();
  };

  const tab = (value: "note" | "call", label: string) => (
    <button
      type="button"
      aria-pressed={kind === value}
      onClick={() => setKind(value)}
      className={`min-h-11 flex-1 rounded-lg px-4 text-sm font-semibold transition-colors sm:min-h-9 sm:flex-none ${kind === value ? "bg-white text-navy shadow-card" : "text-ink-muted hover:text-navy"}`}
    >
      {label}
    </button>
  );

  return (
    <FormWindow title={h.add} closeLabel={labels.common.cancel} busy={busy} onClose={onClose}>
      <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-4">
        <div role="group" aria-label={h.add} className="flex w-full gap-1 rounded-xl bg-line/60 p-1 sm:w-fit">
          {tab("note", h.note)}
          {tab("call", h.call)}
        </div>
        <Field id="hist-text" label={h.add} error={error}>
          <textarea
            id="hist-text"
            rows={5}
            dir="auto"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError(undefined);
            }}
            placeholder={kind === "note" ? h.placeholderNote : h.placeholderCall}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "hist-text-error" : undefined}
            className={`${fieldClass} py-2.5`}
          />
        </Field>
        <div className={`grid grid-cols-1 gap-3 ${windowFooter}`}>
          {problem && (
            <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
              {problem}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800 disabled:opacity-60">
              {labels.common.save}
            </button>
            <button type="button" onClick={onClose} disabled={busy} className="inline-flex min-h-11 items-center rounded-xl px-4 font-semibold text-navy hover:bg-surface">
              {labels.common.cancel}
            </button>
          </div>
        </div>
      </form>
    </FormWindow>
  );
}

/** Everything that happened to the booking, newest first, with a button to add a note or log a call. */
export function HistoryPanel({ booking, labels, locale, busy, problem, onOpen, onAdd, className = "" }: Props) {
  const h = labels.booking.history;
  const [adding, setAdding] = useState(false);
  const entries = [...booking.timeline].reverse();

  return (
    <Card className={`p-4 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-navy">{h.title}</h2>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            onOpen();
            setAdding(true);
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-navy ring-1 ring-inset ring-line hover:bg-surface"
        >
          <Plus className="size-4" aria-hidden="true" />
          {h.add}
        </button>
      </div>
      {adding && <NoteWindow labels={labels} busy={busy} problem={problem} onAdd={onAdd} onClose={() => setAdding(false)} />}

      <ol aria-live="polite" aria-relevant="additions" className="mt-6 grid grid-cols-1 gap-5">
        {entries.map((entry) => (
          <li key={entry.id} className="flex gap-3">
            {entry.who ? (
              <Avatar size="md" initials={initialsOf(entry.who.name)} />
            ) : (
              <span aria-hidden="true" className="grid grid-cols-1 size-9 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700">
                <UserRound className="size-4.5" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-navy">{historyText(entry, labels, locale)}</p>
              {entry.text && (entry.type === "note" || entry.type === "call" || entry.type === "file") && (
                <p dir="auto" className="mt-1.5 whitespace-pre-line break-words rounded-xl bg-surface px-3 py-2 text-sm text-navy">
                  {entry.text}
                </p>
              )}
              <p className="mt-1 text-xs text-ink-muted">{ago(minutesSinceIso(entry.createdAt), labels.common.time)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
