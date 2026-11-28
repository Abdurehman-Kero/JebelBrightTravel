import type { ReactNode } from "react";
import { ArrowRight, CircleCheck, CircleX } from "lucide-react";
import type { Booking } from "@/data/types";
import { customerLanguageNames, type Locale } from "@/i18n/config";
import { fmt, formatDate } from "@/i18n/format";
import { Avatar, Card } from "@/components/ui/primitives";
import { serviceIcon } from "@/components/ui/serviceIcons";
import { PaymentChip, StageChip } from "@/components/ui/status";
import type { People } from "./historyText";
import type { BookingLabels } from "./labels";

type NextKey = keyof BookingLabels["booking"]["next"];

type Props = {
  booking: Booking;
  labels: BookingLabels;
  locale: Locale;
  people: People;
  onNext: () => void;
  onLost: () => void;
  /** The "mark as lost" form, shown inside the card while it is open. */
  children?: ReactNode;
};

/** Reference, trip, status, who asked, who handles it, and the one next step (plus "mark as lost"). */
export function BookingHeader({ booking: b, labels, locale, people, onNext, onLost, children }: Props) {
  const t = labels.booking;
  const Icon = serviceIcon[b.service];
  const assignee = people[b.assignee];
  const closed = b.stage === "lost";
  const done = b.stage === "ready";

  return (
    <Card className="p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 id="booking-title" tabIndex={-1} className="text-2xl font-bold tracking-tight text-navy outline-none sm:text-3xl" dir="ltr">
              {b.ref}
            </h1>
            <StageChip stage={b.stage} label={labels.stages[b.stage]} />
            <PaymentChip state={b.payment} label={labels.payments[b.payment]} />
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-navy">
            <Icon className="size-[1.15rem] shrink-0 text-sky-700" aria-hidden="true" />
            {b.detail}
            {b.departure && <span className="text-ink-muted">· {formatDate(b.departure, locale)}</span>}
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
                <button
                  type="button"
                  id="booking-next"
                  onClick={onNext}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-5 font-semibold text-white transition-colors hover:bg-navy-800"
                >
                  {t.next[b.stage as NextKey]}
                  <ArrowRight className="size-4.5 rtl:-scale-x-100" aria-hidden="true" />
                </button>
                <button type="button" id="booking-lost" onClick={onLost} className="inline-flex min-h-11 items-center rounded-xl px-4 font-semibold text-danger transition-colors hover:bg-danger-50">
                  {t.lost.action}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {closed && (
        <p role="status" className="mt-4 flex items-center gap-2 rounded-xl bg-danger-50 px-3 py-2.5 font-semibold text-danger">
          <CircleX className="size-5 shrink-0" aria-hidden="true" />
          {fmt(t.lost.banner, { reason: t.lost.reasons[b.lostReason ?? "other"] })}
        </p>
      )}
      {children}

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-4 lg:grid-cols-4 lg:gap-x-8">
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t.requester}</dt>
          <dd className="mt-1 font-semibold text-navy">{b.customer.name}</dd>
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
          <dd className="mt-1 font-semibold text-navy">{labels.sources[b.customer.source]}</dd>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t.assigned}</dt>
          <dd className="mt-1 flex items-center gap-2">
            <Avatar size="sm" initials={assignee.initials} />
            <span>
              <span className="block font-semibold text-navy">{assignee.name}</span>
              <span className="block text-xs text-ink-muted">{labels.roles[assignee.role]}</span>
            </span>
          </dd>
        </div>
      </dl>
    </Card>
  );
}
