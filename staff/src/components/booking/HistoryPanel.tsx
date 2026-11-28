import { useState, type FormEvent } from "react";
import { UserRound } from "lucide-react";
import type { Booking } from "@/data/types";
import type { Locale } from "@/i18n/config";
import { ago } from "@/i18n/time";
import { Field, fieldClass } from "@/components/ui/Field";
import { Avatar, Card } from "@/components/ui/primitives";
import { historyText, type People } from "./historyText";
import type { BookingLabels } from "./labels";

type Props = {
  booking: Booking;
  labels: BookingLabels;
  locale: Locale;
  people: People;
  onAdd: (kind: "note" | "call", text: string) => void;
  className?: string;
};

/** Everything that happened to the booking, newest first, with a box to add a note or log a call. */
export function HistoryPanel({ booking, labels, locale, people, onAdd, className = "" }: Props) {
  const h = labels.booking.history;
  const [kind, setKind] = useState<"note" | "call">("note");
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) {
      setError(h.required);
      document.getElementById("hist-text")?.focus();
      return;
    }
    onAdd(kind, text);
    setText("");
    setError(undefined);
  };

  // Newest first; entries made in this session (0 minutes ago) keep the order they were added in.
  const entries = booking.history
    .map((entry, i) => ({ entry, i }))
    .sort((a, b) => a.entry.minutesAgo - b.entry.minutesAgo || b.i - a.i)
    .map((x) => x.entry);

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
    <Card className={`p-4 sm:p-6 ${className}`}>
      <h2 className="text-lg font-bold text-navy">{h.title}</h2>

      <form noValidate onSubmit={submit} className="mt-4 grid gap-3 rounded-2xl bg-surface p-3 sm:p-4">
        <div role="group" aria-label={h.add} className="flex w-full gap-1 rounded-xl bg-line/60 p-1 sm:w-fit">
          {tab("note", h.note)}
          {tab("call", h.call)}
        </div>
        <Field id="hist-text" label={h.add} error={error}>
          <textarea
            id="hist-text"
            rows={3}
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
        <div>
          <button type="submit" className="inline-flex min-h-11 items-center rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800">
            {labels.common.save}
          </button>
        </div>
      </form>

      <ol aria-live="polite" aria-relevant="additions" className="mt-6 grid gap-5">
        {entries.map((entry) => (
          <li key={entry.id} className="flex gap-3">
            {entry.who ? (
              <Avatar size="md" initials={people[entry.who].initials} />
            ) : (
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700">
                <UserRound className="size-4.5" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-navy">{historyText(entry, labels, locale, people)}</p>
              {entry.text && (
                <p dir="auto" className="mt-1.5 rounded-xl bg-surface px-3 py-2 text-sm text-navy">
                  {entry.text}
                </p>
              )}
              <p className="mt-1 text-xs text-ink-muted">{ago(entry.minutesAgo, labels.common.time)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
