import { useRef, useState, type FormEvent } from "react";
import { BadgeCheck, Check, CircleAlert, CircleX, ExternalLink, FileText, LoaderCircle, Trash2, Undo2, Upload, X } from "lucide-react";
import type { BookingDetail, BookingDocument, DocumentKind } from "@/components/bookings/types";
import { isClosed } from "@/components/bookings/types";
import { Chip, type Tone } from "@/components/ui/Chip";
import { Field, fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { fmt } from "@/i18n/format";
import type { BookingLabels } from "./labels";

const stateStyle = {
  verified: { tone: "success", Icon: BadgeCheck },
  received: { tone: "warning", Icon: CircleAlert },
  rejected: { tone: "danger", Icon: CircleX },
} as const satisfies Record<BookingDocument["status"], { tone: Tone; Icon: typeof BadgeCheck }>;

const kinds = ["passport", "photo", "vaccination", "receipt", "visa", "ticket", "voucher", "other"] as const satisfies readonly DocumentKind[];
/** Papers that belong to a person: the traveler has to be chosen. */
const personal: readonly DocumentKind[] = ["passport", "photo", "vaccination"];

const size = (bytes: number) => (bytes >= 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

type Props = {
  booking: BookingDetail;
  labels: BookingLabels;
  busy: boolean;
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
export function DocumentsPanel({ booking, labels, busy, onUpload, onDecide, onRemove, className = "" }: Props) {
  const d = labels.booking.documents;
  const kindNames = { ...d.kinds, vaccination: d.kinds.vaccine } as Record<string, string>;
  const states = { verified: d.states.verified, received: d.states.check, rejected: d.states.rejected };
  const open = !isClosed(booking.stage);
  const fileInput = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<DocumentKind>("passport");
  const [traveler, setTraveler] = useState(booking.travelers[0]?.id ?? "");
  const [error, setError] = useState<string>();
  const [refusing, setRefusing] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const button = "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors disabled:opacity-60 sm:min-h-9";
  const needsTraveler = personal.includes(type);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const file = fileInput.current?.files?.[0];
    if (!file) return setError(d.upload.chooseFile);
    if (needsTraveler && !traveler) return setError(labels.office.errors.needs_traveler);
    setError(undefined);
    if (await onUpload(file, type, needsTraveler || traveler ? traveler || undefined : undefined)) {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function refuse(id: string) {
    if (reason.trim().length < 3) return setError(labels.office.errors.reason);
    setError(undefined);
    if (await onDecide(id, "rejected", reason.trim())) {
      setRefusing(null);
      setReason("");
    }
  }

  return (
    <Card className={`p-4 sm:p-6 ${className}`}>
      <h2 className="text-lg font-bold text-navy">{d.title}</h2>

      {open && (
        <form noValidate onSubmit={submit} className="mt-4 grid grid-cols-1 gap-3 rounded-2xl bg-surface p-3 sm:p-4">
          <p className="font-semibold text-navy">{d.upload.title}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field id="doc-type" label={d.upload.type}>
              <select id="doc-type" value={type} onChange={(e) => setType(e.target.value as DocumentKind)} className={`${fieldClass} h-11`}>
                {kinds.map((k) => (
                  <option key={k} value={k}>
                    {kindNames[k]}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="doc-owner" label={d.upload.owner}>
              <select id="doc-owner" value={traveler} onChange={(e) => setTraveler(e.target.value)} className={`${fieldClass} h-11`}>
                {!needsTraveler && <option value="">{d.wholeBooking}</option>}
                {booking.travelers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field id="doc-file" label={d.upload.file} help={d.upload.help}>
            <input id="doc-file" ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className={`${fieldClass} py-2 text-sm`} />
          </Field>
          {error && (
            <p role="alert" className="text-sm font-medium text-danger">
              {error}
            </p>
          )}
          <div>
            <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800 disabled:opacity-60">
              {busy ? <LoaderCircle className="size-4.5 animate-spin" aria-hidden="true" /> : <Upload className="size-4.5" aria-hidden="true" />}
              {d.upload.send}
            </button>
          </div>
        </form>
      )}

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
                      <button type="button" disabled={busy} aria-label={fmt(d.rejectLabel, { doc: label })} onClick={() => { setRefusing(doc.id); setReason(""); setError(undefined); }} className={`${button} text-danger ring-1 ring-danger/30 hover:bg-danger-50`}>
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

                {refusing === doc.id && (
                  <div className="grid grid-cols-1 gap-2 rounded-xl bg-danger-50 p-3 ring-1 ring-danger/25 sm:ms-[3.25rem]">
                    <label htmlFor={`refuse-${doc.id}`} className="text-sm font-semibold text-navy">
                      {d.rejectWhy}
                    </label>
                    <input id={`refuse-${doc.id}`} dir="auto" value={reason} onChange={(e) => setReason(e.target.value)} className={`${fieldClass} h-11`} />
                    {error && (
                      <p role="alert" className="text-sm font-medium text-danger">
                        {error}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={busy} onClick={() => void refuse(doc.id)} className="inline-flex min-h-11 items-center rounded-xl bg-danger px-4 font-semibold text-white hover:opacity-90 disabled:opacity-60">
                        {d.confirmReject}
                      </button>
                      <button type="button" onClick={() => setRefusing(null)} className="inline-flex min-h-11 items-center rounded-xl px-4 font-semibold text-navy hover:bg-white">
                        {labels.common.cancel}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
