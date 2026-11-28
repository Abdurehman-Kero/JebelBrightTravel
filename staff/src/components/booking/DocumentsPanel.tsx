import { BadgeCheck, Check, CircleAlert, CircleX, FileText, Undo2, X } from "lucide-react";
import type { Booking, DocumentItem } from "@/data/types";
import { fmt } from "@/i18n/format";
import { Chip, type Tone } from "@/components/ui/Chip";
import { Card } from "@/components/ui/primitives";
import type { BookingLabels } from "./labels";

const stateStyle = {
  verified: { tone: "success", Icon: BadgeCheck },
  check: { tone: "warning", Icon: CircleAlert },
  rejected: { tone: "danger", Icon: CircleX },
} as const satisfies Record<DocumentItem["state"], { tone: Tone; Icon: typeof BadgeCheck }>;

/** The uploaded documents with a decision for each: verify, reject (and undo). The real screen shows the file beside the data. */
export function DocumentsPanel({ booking, labels, onDecide, className = "" }: { booking: Booking; labels: BookingLabels; onDecide: (id: string, state: DocumentItem["state"]) => void; className?: string }) {
  const d = labels.booking.documents;
  const button = "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors sm:min-h-9";
  const decide = (id: string, state: DocumentItem["state"]) => {
    onDecide(id, state);
    // The button that was pressed is replaced by another one: keep the keyboard on the same document.
    requestAnimationFrame(() => document.getElementById(state === "check" ? `doc-verify-${id}` : `doc-undo-${id}`)?.focus());
  };
  return (
    <Card className={`p-4 sm:p-6 ${className}`}>
      <h2 className="text-lg font-bold text-navy">{d.title}</h2>
      {booking.documents.length === 0 ? (
        <p className="mt-3 text-ink-muted">{d.empty}</p>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {booking.documents.map((doc) => {
            const { tone, Icon } = stateStyle[doc.state];
            const name = `${d.kinds[doc.kind]}: ${doc.owner}`;
            return (
              <li key={doc.id} className="grid grid-cols-1 gap-2.5 py-3.5">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-ink-muted">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-navy">{d.kinds[doc.kind]}</p>
                    <p className="text-sm text-ink-muted">{doc.owner}</p>
                  </div>
                  <Chip tone={tone} Icon={Icon}>
                    {d.states[doc.state]}
                  </Chip>
                </div>
                <div className="flex flex-wrap gap-2 ps-[3.25rem]">
                  {doc.state === "check" ? (
                    <>
                      <button type="button" id={`doc-verify-${doc.id}`} aria-label={fmt(d.verifyLabel, { doc: name })} onClick={() => decide(doc.id, "verified")} className={`${button} text-success ring-1 ring-success/30 hover:bg-success-50`}>
                        <Check className="size-4" aria-hidden="true" />
                        {d.verify}
                      </button>
                      <button type="button" aria-label={fmt(d.rejectLabel, { doc: name })} onClick={() => decide(doc.id, "rejected")} className={`${button} text-danger ring-1 ring-danger/30 hover:bg-danger-50`}>
                        <X className="size-4" aria-hidden="true" />
                        {d.reject}
                      </button>
                    </>
                  ) : (
                    <button type="button" id={`doc-undo-${doc.id}`} onClick={() => decide(doc.id, "check")} className={`${button} text-sky-700 hover:bg-sky-50`}>
                      <Undo2 className="size-4" aria-hidden="true" />
                      {labels.common.undo}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
