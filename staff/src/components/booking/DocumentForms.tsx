import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { LoaderCircle, Upload } from "lucide-react";
import type { BookingDetail, DocumentKind } from "@/components/bookings/types";
import { Field, fieldClass } from "@/components/ui/Field";
import { FormWindow, windowFooter } from "@/components/ui/FormWindow";
import type { BookingLabels } from "./labels";

const kinds = ["passport", "photo", "vaccination", "receipt", "visa", "ticket", "voucher", "other"] as const satisfies readonly DocumentKind[];
/** Papers that belong to a person: the traveler has to be chosen. */
const personal: readonly DocumentKind[] = ["passport", "photo", "vaccination"];

/** What each kind of document is called. */
export const kindNamesOf = (labels: BookingLabels) => ({ ...labels.booking.documents.kinds, vaccination: labels.booking.documents.kinds.vaccine }) as Record<string, string>;

type Shared = { labels: BookingLabels; busy: boolean; /** Why the last try was not saved. */ problem?: string; onClose: () => void };

function Footer({ labels, busy, problem, onClose, children }: Shared & { children: ReactNode }) {
  return (
    <div className={`grid grid-cols-1 gap-3 ${windowFooter}`}>
      {problem && (
        <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
          {problem}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {children}
        <button type="button" onClick={onClose} disabled={busy} className="inline-flex min-h-11 items-center rounded-xl px-4 font-semibold text-navy hover:bg-surface">
          {labels.common.cancel}
        </button>
      </div>
    </div>
  );
}

/** Adding a customer's file to the booking: what it is, whose it is, and the file itself. */
export function UploadWindow({ booking, onUpload, ...shared }: Shared & { booking: BookingDetail; onUpload: (file: File, type: DocumentKind, travelerId: string | undefined) => Promise<boolean> }) {
  const { labels, busy, problem, onClose } = shared;
  const d = labels.booking.documents;
  const names = kindNamesOf(labels);
  const fileInput = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<DocumentKind>("passport");
  const [traveler, setTraveler] = useState(booking.travelers[0]?.id ?? "");
  const [error, setError] = useState<string>();
  const needsTraveler = personal.includes(type);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const file = fileInput.current?.files?.[0];
    if (!file) return setError(d.upload.chooseFile);
    if (needsTraveler && !traveler) return setError(labels.office.errors.needs_traveler);
    setError(undefined);
    if (await onUpload(file, type, traveler || undefined)) onClose();
  }

  return (
    <FormWindow title={d.upload.title} closeLabel={labels.common.cancel} busy={busy} onClose={onClose}>
      <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="doc-type" label={d.upload.type}>
            <select id="doc-type" value={type} onChange={(e) => setType(e.target.value as DocumentKind)} className={`${fieldClass} h-11`}>
              {kinds.map((k) => (
                <option key={k} value={k}>
                  {names[k]}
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
        <Footer {...shared} problem={error ?? problem}>
          <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800 disabled:opacity-60">
            {busy ? <LoaderCircle className="size-4.5 animate-spin" aria-hidden="true" /> : <Upload className="size-4.5" aria-hidden="true" />}
            {d.upload.send}
          </button>
        </Footer>
      </form>
    </FormWindow>
  );
}

/** Refusing a document: why, so that the customer can be told what to bring instead. */
export function RefuseWindow({ document, onRefuse, ...shared }: Shared & { document: { id: string; label: string }; onRefuse: (id: string, reason: string) => Promise<boolean> }) {
  const { labels, busy, problem, onClose } = shared;
  const d = labels.booking.documents;
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (reason.trim().length < 3) return setError(labels.office.errors.reason);
    setError(undefined);
    if (await onRefuse(document.id, reason.trim())) onClose();
  }

  return (
    <FormWindow title={d.reject} help={document.label} closeLabel={labels.common.cancel} busy={busy} onClose={onClose}>
      <form noValidate onSubmit={submit} className="grid grid-cols-1 gap-4">
        <Field id={`refuse-${document.id}`} label={d.rejectWhy}>
          <input id={`refuse-${document.id}`} dir="auto" value={reason} onChange={(e) => setReason(e.target.value)} className={`${fieldClass} h-11`} />
        </Field>
        <Footer {...shared} problem={error ?? problem}>
          <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center rounded-xl bg-danger px-4 font-semibold text-white hover:opacity-90 disabled:opacity-60">
            {d.confirmReject}
          </button>
        </Footer>
      </form>
    </FormWindow>
  );
}
