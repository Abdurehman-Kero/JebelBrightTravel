"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { officeErrorMessage, requestJson, uploadDocument, type ApiResult } from "@/components/auth/api";
import { checklistStep, isClosed, type BookingDetail, type DepartureOption, type DocumentKind, type LostReason } from "@/components/bookings/types";
import type { PaymentMethod } from "@/components/office/types";
import type { Locale } from "@/i18n/config";
import { LostForm } from "./ActionPanels";
import { BookingHeader } from "./BookingHeader";
import { DocumentsPanel } from "./DocumentsPanel";
import { HistoryPanel } from "./HistoryPanel";
import type { BookingLabels } from "./labels";
import { MoneyPanel, type Panel } from "./MoneyPanel";
import { StageProgress } from "./StageProgress";
import { TravelersPanel } from "./TravelersPanel";

type Open = Exclude<Panel, null>;

/** The first field of each form (it gets the keyboard when the form opens) and the button that opens it (it gets it back). */
const firstField: Record<Open, string> = { price: "sp-amount", accept: "ac-deposit", payment: "pay-amount", lost: "lost-reason" };
const opener: Record<Open, string> = { price: "open-price", accept: "booking-next", payment: "open-payment", lost: "booking-lost" };

/** Puts the keyboard on the first of these elements that exists once React has updated the page. */
const focusSoon = (...ids: string[]) =>
  requestAnimationFrame(() => {
    const target = ids.map((id) => document.getElementById(id)).find((el) => el !== null);
    target?.focus({ preventScroll: true });
  });

type Props = {
  booking: BookingDetail;
  labels: BookingLabels;
  locale: Locale;
  meId: string;
  isAdmin: boolean;
  /** The departures to choose from (Umrah and Hajj bookings that are still open), or null. */
  departures: DepartureOption[] | null;
  /** A form to open straight away, for example from the "price" items in the inbox. */
  initialPanel: Panel;
  /** Whether this person may record payments (the Payments area: the CEO, and staff the CEO gave it to). */
  canRecordPayments: boolean;
};

/**
 * The booking screen. The data is the database's: every button calls the API (which checks the rules and writes the history), then the
 * page is read again, so what is shown is always what is saved. The one "next step" button follows the stage: send the price, record that
 * the customer said yes, record the deposit (someone else verifies it, which confirms the booking), then the checklist, then the trip.
 */
export function BookingWorkspace({ booking, labels, locale, meId, isAdmin, departures, initialPanel, canRecordPayments }: Props) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(initialPanel);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const reference = booking.reference;

  // A form that opens takes the keyboard and scrolls into view (without animation for people who asked for less motion).
  useEffect(() => {
    if (!panel) return;
    const field = document.getElementById(firstField[panel]);
    if (!field) return;
    field.focus({ preventScroll: true });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    field.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }, [panel]);

  /** Runs one request; on success the page is read again. Returns whether it worked, and shows what went wrong when it did not. */
  async function run(send: () => Promise<ApiResult>): Promise<boolean> {
    if (busy) return false;
    setBusy(true);
    setProblem(undefined);
    const result = await send();
    setBusy(false);
    if (result.kind !== "ok") {
      setProblem(result.kind === "error" && result.status === 413 ? labels.booking.documents.tooBig : officeErrorMessage(result, labels));
      return false;
    }
    router.refresh();
    return true;
  }
  const call = (method: "POST" | "PATCH" | "DELETE", path: string, body?: object) => run(() => requestJson(method, path, method === "DELETE" ? undefined : (body ?? {})));
  const act = (path: string, body?: object) => call("POST", `/api/staff/bookings/${reference}${path}`, body);

  const close = (from: Open) => {
    setPanel(null);
    focusSoon(opener[from], "booking-title");
  };
  const closeAfter = (from: Open) => async (ok: Promise<boolean>) => {
    if (await ok) close(from);
  };

  const step = checklistStep(booking.travelers);
  // What the one big button does, by stage (the price, the yes and the deposit open a form; the rest are one tap).
  const next: { label: string; run: () => void } | null = (() => {
    const n = labels.booking.next;
    switch (booking.stage) {
      case "new_request":
        return { label: n.request, run: () => setPanel("price") };
      case "price_sent":
        return { label: n.priced, run: () => setPanel("accept") };
      case "pending_payment":
        return canRecordPayments ? { label: n.accepted, run: () => setPanel("payment") } : null;
      case "confirmed":
        return { label: n.deposit, run: () => void act("/advance") };
      case "in_progress":
        return step === "done" ? { label: n.tickets, run: () => void act("/advance") } : { label: labels.booking.checklist[step], run: () => void act(`/checklist/${step}`) };
      case "ready_to_travel":
        return { label: n.readyToTravel, run: () => void act("/advance") };
      case "traveling":
        return { label: n.traveling, run: () => void act("/advance") };
      default:
        return null;
    }
  })();

  const closed = isClosed(booking.stage);
  const early = booking.stage === "new_request" || booking.stage === "price_sent";
  const canTake = booking.assignee?.id !== meId && (!booking.assignee || isAdmin);
  const side = "lg:col-start-1";

  return (
    <div className="grid grid-cols-1 gap-5 lg:gap-6">
      <BookingHeader booking={booking} labels={labels} locale={locale} canTake={canTake} busy={busy} nextLabel={next?.label ?? null} onNext={() => next?.run()} onLost={() => setPanel("lost")} onTake={() => void act("/assign")} onContact={(via) => void act("/contacted", { via })} onUndoContact={() => void act("/contacted", { done: false })}>
        {panel === "lost" && !closed && <LostForm cancelling={!early} labels={labels} busy={busy} onSubmit={(reason: LostReason) => void closeAfter("lost")(act("/lost", { reason }))} onCancel={() => close("lost")} />}
        {problem && (
          <p role="alert" className="mt-4 rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
            {problem}
          </p>
        )}
      </BookingHeader>

      {!closed && <StageProgress stage={booking.stage} labels={labels} />}

      {/* One column on phones (money first, because it holds the actions); on wide screens the money panel sits to the right. */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-6">
        <MoneyPanel
          booking={booking}
          labels={labels}
          locale={locale}
          panel={panel}
          busy={busy}
          canRecordPayments={canRecordPayments}
          onPanel={setPanel}
          departures={departures}
          onDeparture={(departureId) => void act("/departure", { departureId })}
          onSendPrice={(amountBirr, validDays, reason) => void closeAfter("price")(act("/price", { amountBirr, validDays, ...(reason ? { reason } : {}) }))}
          onAccept={(depositBirr) => void closeAfter("accept")(act("/accept", depositBirr === undefined ? {} : { depositBirr }))}
          onPayment={(amountBirr: number, method: PaymentMethod) => void closeAfter("payment")(call("POST", "/api/staff/payments", { reference, amountBirr, method }))}
          className="lg:col-start-2 lg:row-span-3 lg:row-start-1"
        />
        <TravelersPanel booking={booking} labels={labels} busy={busy} onChange={(travelerId, field, value) => void call("PATCH", `/api/staff/bookings/${reference}/travelers/${travelerId}`, { [field]: field === "roomType" && value === "" ? null : value })} className={side} />
        <DocumentsPanel
          booking={booking}
          labels={labels}
          busy={busy}
          onUpload={(file: File, type: DocumentKind, travelerId: string | undefined) => run(() => uploadDocument(reference, file, { type, travelerId }))}
          onDecide={(id, status, reason) => call("POST", `/api/staff/documents/${id}/decision`, { status, ...(reason ? { reason } : {}) })}
          onRemove={(id) => void call("DELETE", `/api/staff/documents/${id}`)}
          className={side}
        />
        <HistoryPanel booking={booking} labels={labels} locale={locale} busy={busy} onAdd={(kind, text) => act("/entries", { kind, text })} className={side} />
      </div>
    </div>
  );
}
