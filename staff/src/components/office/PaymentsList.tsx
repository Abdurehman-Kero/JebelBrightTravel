"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, LoaderCircle, X } from "lucide-react";
import { officeErrorMessage, requestJson } from "@/components/auth/api";
import { buttonDanger, buttonOutline, buttonPrimary, buttonQuiet } from "@/components/staff/styles";
import { Chip } from "@/components/ui/Chip";
import { fieldClass } from "@/components/ui/Field";
import { Card } from "@/components/ui/primitives";
import { serviceLabelKey } from "@/components/website/types";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { Birr } from "./Birr";
import { dayOf } from "./format";
import type { OfficeLabels, PaymentItem } from "./types";

/**
 * The payments of one tab. In the "to verify" tab each payment has Verify and Reject: verifying counts the money on the booking, rejecting
 * asks for a short reason that stays with the payment. A payment someone recorded cannot be verified by the same person (the API refuses
 * it too), so that button is off with a note. After an action the page is read again, so the lists and the totals are always the real ones.
 */
export function PaymentsList({ items, labels, locale, meId }: { items: PaymentItem[]; labels: OfficeLabels; locale: Locale; meId: string }) {
  const p = labels.office.payments;
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState<{ id: string; text: string }>();

  async function act(item: PaymentItem, action: "verify" | "reject") {
    if (busy) return;
    if (action === "reject" && reason.trim().length < 3) return setProblem({ id: item.id, text: labels.office.errors.reason });
    setBusy(item.id);
    setProblem(undefined);
    const result = await requestJson("POST", `/api/staff/payments/${item.id}/${action}`, action === "reject" ? { reason } : undefined);
    setBusy(null);
    if (result.kind !== "ok") return setProblem({ id: item.id, text: officeErrorMessage(result, labels) });
    setRejecting(null);
    setReason("");
    router.refresh();
  }

  return (
    <ul className="grid grid-cols-1 gap-3">
      {items.map((item) => {
        const own = item.status === "submitted" && item.recordedById === meId;
        const working = busy === item.id;
        return (
          <li key={item.id}>
            <Card className="grid grid-cols-1 gap-3 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <Link href={`/bookings/${item.reference}`} dir="ltr" className="font-semibold text-sky-700 hover:underline">
                      {item.reference}
                    </Link>
                    <span dir="auto" className="font-semibold text-navy">
                      {item.customer}
                    </span>
                    <span className="text-sm text-ink-muted">{labels.services[serviceLabelKey[item.service]]}</span>
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
                    <Chip tone="info">{labels.office.methods[item.method]}</Chip>
                    {[item.channel, item.payerName ? fmt(p.payer, { name: item.payerName }) : null, item.transactionRef ? fmt(p.transaction, { ref: item.transactionRef }) : null].filter(Boolean).map((part) => (
                      <span key={part} dir="auto">
                        {part}
                      </span>
                    ))}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-xl font-bold text-navy">
                    <Birr santim={item.amountSantim} locale={locale} />
                  </p>
                  {item.bookingTotalSantim !== null && (
                    <p className="text-sm text-ink-muted">
                      {fmt(p.expected, { amount: "" })}
                      <Birr santim={item.bookingTotalSantim} locale={locale} />
                    </p>
                  )}
                </div>
              </div>

              <p className="text-sm text-ink-muted">
                {[item.recordedBy ? fmt(p.recordedBy, { name: item.recordedBy }) : null, formatDate(dayOf(item.createdAt), locale), item.status !== "submitted" && item.verifiedBy ? fmt(p.checkedBy, { name: item.verifiedBy }) : null].filter(Boolean).join(" · ")}
              </p>
              {item.status === "rejected" && item.rejectReason && <p className="text-sm font-medium text-danger">{fmt(p.reason, { reason: item.rejectReason })}</p>}

              {item.status === "submitted" &&
                (rejecting === item.id ? (
                  <div className="grid grid-cols-1 gap-3 rounded-xl bg-surface p-3">
                    <label htmlFor={`reason-${item.id}`} className="text-sm font-semibold text-navy">
                      {p.rejectReason}
                    </label>
                    <input id={`reason-${item.id}`} dir="auto" value={reason} onChange={(event) => setReason(event.target.value)} className={`${fieldClass} h-12`} />
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={working} onClick={() => void act(item, "reject")} className={buttonDanger}>
                        {working ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}
                        {p.confirmReject}
                      </button>
                      <button type="button" disabled={working} onClick={() => { setRejecting(null); setReason(""); setProblem(undefined); }} className={buttonQuiet}>
                        {p.cancel}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" disabled={own || busy !== null} onClick={() => void act(item, "verify")} className={buttonPrimary}>
                      {working ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
                      {p.verify}
                    </button>
                    <button type="button" disabled={busy !== null} onClick={() => { setRejecting(item.id); setProblem(undefined); }} className={buttonOutline}>
                      <X className="size-4" aria-hidden="true" />
                      {p.reject}
                    </button>
                    {own && <span className="text-sm text-ink-muted">{p.ownHint}</span>}
                  </div>
                ))}
              {problem?.id === item.id && (
                <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
                  {problem.text}
                </p>
              )}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
