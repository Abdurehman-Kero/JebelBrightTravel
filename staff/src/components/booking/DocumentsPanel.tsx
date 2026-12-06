import { useState } from "react";
import { BadgeCheck, Check, CircleAlert, CircleX, ExternalLink, FileText, Trash2, Undo2, Upload, X } from "lucide-react";
import type { BookingDetail, BookingDocument, DocumentKind } from "@/components/bookings/types";
import { isClosed } from "@/components/bookings/types";
import { Chip, type Tone } from "@/components/ui/Chip";
import { Card } from "@/components/ui/primitives";
import { fmt } from "@/i18n/format";
import { kindNamesOf, RefuseWindow, UploadWindow } from "./DocumentForms";
import type { BookingLabels } from "./labels";

const stateStyle = {
  verified: { tone: "success", Icon: BadgeCheck },
  received: { tone: "warning", Icon: CircleAlert },
  rejected: { tone: "danger", Icon: CircleX },
} as const satisfies Record<BookingDocument["status"], { tone: Tone; Icon: typeof BadgeCheck }>;

const size = (bytes: number) => (bytes >= 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

type Props = {
  booking: BookingDetail;
  labels: BookingLabels;
  busy: boolean;
  /** Why the last try was not saved. */
  problem?: string;
  /** Called when a window opens, so an old error is not shown in it. */
  onOpen: () => void;
  onUpload: (file: File, type: DocumentKind, travelerId: string | undefined) => Promise<boolean>;
  onDecide: (id: string, status: BookingDocument["status"], reason?: string) => Promise<boolean>;
  onRemove: (id: string) => void;
  className?: string;
};

/**
 * The customers' files for this booking: upload one (JPEG, PNG, WebP or PDF), open it (private: it opens only with a signed-in session), check
 * it or refuse it with a reason, put it back, or remove one that was uploaded by mistake. Checking a traveler's passport and photo is what marks
 * their documents complete.
 */
export function DocumentsPanel({ booking, labels, busy, problem, onOpen, onUpload, onDecide, onRemove, className = "" }: Props) {
  const d = labels.booking.documents;
  const kindNames = kindNamesOf(labels);
  const states = { verified: d.states.verified, received: d.states.check, rejected: d.states.rejected };
  const open = !isClosed(booking.stage);
  const [uploading, setUploading] = useState(false);
  const [refusing, setRefusing] = useState<{ id: string; label: string } | null>(null);
  const button = "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors disabled:opacity-60 sm:min-h-9";
  const shared = { labels, busy, problem };

  return (
    <Card className={`p-4 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-navy">{d.title}</h2>
        {open && (
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => {
              onOpen();
              setUploading(true);
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-navy ring-1 ring-inset ring-line hover:bg-surface"
          >
            <Upload className="size-4" aria-hidden="true" />
            {d.upload.title}
          </button>
        )}
      </div>
      {uploading && <UploadWindow {...shared} booking={booking} onUpload={onUpload} onClose={() => setUploading(false)} />}
      {refusing && <RefuseWindow {...shared} document={refusing} onRefuse={(id, reason) => onDecide(id, "rejected", reason)} onClose={() => setRefusing(null)} />}

      {booking.documents.length === 0 ? (
        <p className="mt-4 text-ink-muted">{d.empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {booking.documents.map((doc) => {
            const { tone, Icon } = stateStyle[doc.status];
            const label = `${kindNames[doc.type] ?? doc.type}${doc.owner ? `: ${doc.owner}` : ""}`;
            return (
              <li key={doc.id} className="grid grid-cols-1 gap-2.5 py-3.5">
                <div className="flex items-start gap-3">
                  <span className="grid grid-cols-1 size-10 shrink-0 place-items-center rounded-xl bg-surface text-ink-muted">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-navy">{kindNames[doc.type] ?? doc.type}</p>
                    {doc.owner && (
                      <p dir="auto" className="text-sm text-ink-muted">
                        {doc.owner}
                      </p>
                    )}
                    <p dir="auto" className="truncate text-xs text-ink-muted">
                      {doc.name ?? "-"} · <bdi dir="ltr">{size(doc.sizeBytes)}</bdi>
                    </p>
                    <p className="text-xs text-ink-muted">
                      {doc.verifiedBy && doc.status !== "received" ? fmt(d.checkedBy, { name: doc.verifiedBy }) : doc.uploadedBy ? fmt(d.uploadedBy, { name: doc.uploadedBy }) : ""}
                    </p>
                    {doc.status === "rejected" && doc.rejectReason && (
                      <p dir="auto" className="mt-1 text-sm text-danger">
                        {fmt(d.reason, { reason: doc.rejectReason })}
                      </p>
                    )}
                  </div>
                  <Chip tone={tone} Icon={Icon}>
                    {states[doc.status]}
                  </Chip>
                </div>

                <div className="flex flex-wrap gap-2 ps-[3.25rem]">
                  <a href={`/api/staff/documents/${doc.id}/file`} target="_blank" rel="noopener noreferrer" className={`${button} text-navy ring-1 ring-line hover:bg-surface`}>
                    <ExternalLink className="size-4" aria-hidden="true" />
                    {d.open}
                  </a>
                  {doc.status === "received" ? (
                    <>
                      <button type="button" disabled={busy} aria-label={fmt(d.verifyLabel, { doc: label })} onClick={() => void onDecide(doc.id, "verified")} className={`${button} text-success ring-1 ring-success/30 hover:bg-success-50`}>
                        <Check className="size-4" aria-hidden="true" />
                        {d.verify}
                      </button>
                      <button type="button" disabled={busy} aria-label={fmt(d.rejectLabel, { doc: label })} aria-haspopup="dialog" onClick={() => { onOpen(); setRefusing({ id: doc.id, label }); }} className={`${button} text-danger ring-1 ring-danger/30 hover:bg-danger-50`}>
                        <X className="size-4" aria-hidden="true" />
                        {d.reject}
                      </button>
                    </>
                  ) : (
                    <button type="button" disabled={busy} aria-label={`${labels.common.undo}: ${label}`} onClick={() => void onDecide(doc.id, "received")} className={`${button} text-sky-700 hover:bg-sky-50`}>
                      <Undo2 className="size-4" aria-hidden="true" />
                      {labels.common.undo}
                    </button>
                  )}
                  {doc.status !== "verified" && (
                    <button type="button" disabled={busy} aria-label={`${d.remove}: ${label}`} onClick={() => onRemove(doc.id)} className={`${button} text-ink-muted hover:bg-surface`}>
                      <Trash2 className="size-4" aria-hidden="true" />
                      {d.remove}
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
