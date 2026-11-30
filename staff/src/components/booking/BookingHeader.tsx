import type { ReactNode } from "react";
import { ArrowRight, CircleCheck, CircleX, HandHelping } from "lucide-react";
import { reasonText } from "@/components/bookings/reasons";
import { isClosed, type BookingDetail } from "@/components/bookings/types";
import { PaymentBadge, StageBadge } from "@/components/office/chips";
import { ContactBar, type ContactVia } from "@/components/office/ContactBar";
import { textIn } from "@/components/office/format";
import { Avatar, Card } from "@/components/ui/primitives";
import { serviceIcon } from "@/components/ui/serviceIcons";
import { serviceLabelKey } from "@/components/website/types";
import { customerLanguageNames, type Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import type { BookingLabels } from "./labels";

type Props = {
  booking: BookingDetail;
  labels: BookingLabels;
  locale: Locale;
  /** Whether "I will handle it" is offered (nobody has the booking, or this person is the CEO and it is someone else's). */
  canTake: boolean;
  busy: boolean;
  /** The words of the one next step, or null when nothing can be done by this person now. */
  nextLabel: string | null;
  onNext: () => void;
  onLost: () => void;
  onTake: () => void;
  /** The "I contacted the customer" tick, and taking it back. */
  onContact: (via: ContactVia) => void;
  onUndoContact: () => void;
  /** The "mark as lost / cancel" form, shown inside the card while it is open. */
  children?: ReactNode;
};

/** Reference, trip, status, who asked, who handles it, and the one next step (plus "mark as lost" or "cancel"). */
export function BookingHeader({ booking: b, labels, locale, canTake, busy, nextLabel, onNext, onLost, onTake, onContact, onUndoContact, children }: Props) {
  const t = labels.booking;
  const Icon = serviceIcon[b.service];
  const closed = isClosed(b.stage);
  const done = b.stage === "completed";
  const early = b.stage === "new_request" || b.stage === "price_sent";
  const reason = reasonText(labels.office.reports, b.stage === "lost" ? b.lostReason : b.cancelReason);
  const initials = b.assignee?.name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Card className="p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 id="booking-title" tabIndex={-1} className="text-2xl font-bold tracking-tight text-navy outline-none sm:text-3xl" dir="ltr">
              {b.reference}
            </h1>
            <StageBadge stage={b.stage} labels={labels} />
            <PaymentBadge status={b.paymentStatus} labels={labels} />
          </div>
          <p dir="auto" className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-navy">
            <Icon className="size-[1.15rem] shrink-0 text-sky-700" aria-hidden="true" />
            <span className="min-w-0 break-words">{b.summary || labels.services[serviceLabelKey[b.service]]}</span>
            {b.trip && <span className="text-ink-muted">· {textIn(b.trip.title, locale)}</span>}
            {b.departure?.date && <span className="text-ink-muted">· {formatDate(b.departure.date, locale)}</span>}
          </p>
        </div>

        {!closed && (
          <div className="flex flex-wrap items-center gap-2">
            {done ? (
              <p className="inline-flex items-center gap-2 font-semibold text-success">
                <CircleCheck className="size-5" aria-hidden="true" />
                {t.allDone}
              </p>
            ) : (
              <>
                {nextLabel && (
                  <button
                    type="button"
                    id="booking-next"
                    disabled={busy}
                    onClick={onNext}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-5 font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
                  >
                    {nextLabel}
                    <ArrowRight className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
                  </button>
                )}
                <button type="button" id="booking-lost" disabled={busy} onClick={onLost} className="inline-flex min-h-11 items-center rounded-xl px-4 font-semibold text-danger transition-colors hover:bg-danger-50">
                  {early ? t.lost.action : t.lost.cancelAction}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {closed && (
        <p role="status" className="mt-4 flex items-center gap-2 rounded-xl bg-danger-50 px-3 py-2.5 font-semibold text-danger">
          <CircleX className="size-5 shrink-0" aria-hidden="true" />
          {fmt(b.stage === "lost" ? t.lost.banner : t.lost.cancelledBanner, { reason })}
        </p>
      )}
      {children}

      {/* A request is answered by reaching the customer (a call, WhatsApp or Telegram); the tick is for the CEO's check. */}
      {(b.stage === "new_request" || b.stage === "price_sent") && (
        <div className="mt-5 border-t border-line pt-4">
          <ContactBar
            contact={{ phone: b.customer.phone, preferred: b.preferred, contactedAt: b.contactedAt, contactedVia: b.contactedVia, contactedBy: b.contactedBy }}
            labels={labels}
            busy={busy}
            onMark={onContact}
            onUndo={onUndoContact}
          />
        </div>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-4 lg:grid-cols-4 lg:gap-x-8">
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t.requester}</dt>
          <dd dir="auto" className="mt-1 font-semibold text-navy">{b.customer.name}</dd>
          <dd>
            <a href={`tel:${b.customer.phone.replace(/\s/g, "")}`} className="text-sm text-sky-700 hover:underline" dir="ltr">
              {b.customer.phone}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t.language}</dt>
          <dd className="mt-1 font-semibold text-navy">{customerLanguageNames[b.customer.language]}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t.source}</dt>
          <dd className="mt-1 font-semibold text-navy">{labels.office.sources[b.source]}</dd>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t.assigned}</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2">
            {b.assignee ? (
              <>
                <Avatar size="sm" initials={initials ?? ""} />
                <span className="font-semibold text-navy">{b.assignee.name}</span>
              </>
            ) : (
              <span className="text-ink-muted">-</span>
            )}
            {canTake && !closed && (
              <button type="button" disabled={busy} onClick={onTake} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-sky-700 hover:bg-sky-50 disabled:opacity-60">
                <HandHelping className="size-4" aria-hidden="true" />
                {t.take}
              </button>
            )}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
