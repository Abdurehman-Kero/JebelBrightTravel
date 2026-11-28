"use client";

import { useEffect, useReducer, useState } from "react";
import { ME } from "@/data/core";
import { bookingReducer } from "@/data/reducer";
import type { Booking, DocumentItem, LostReason, Method } from "@/data/types";
import type { Locale } from "@/i18n/config";
import { LostForm } from "./ActionPanels";
import { BookingHeader } from "./BookingHeader";
import { DocumentsPanel } from "./DocumentsPanel";
import { HistoryPanel } from "./HistoryPanel";
import type { People } from "./historyText";
import type { BookingLabels } from "./labels";
import { MoneyPanel, type Panel } from "./MoneyPanel";
import { StageProgress } from "./StageProgress";
import { TravelersPanel } from "./TravelersPanel";

type Open = Exclude<Panel, null>;

/** The first field of each form (it gets the keyboard when the form opens) and the button that opens it (it gets it back). */
const firstField: Record<Open, string> = { price: "sp-amount", payment: "pay-amount", lost: "lost-reason" };
const opener: Record<Open, string> = { price: "open-price", payment: "open-payment", lost: "booking-lost" };

/** Puts the keyboard on the first of these elements that exists once React has updated the page. */
const focusSoon = (...ids: string[]) =>
  requestAnimationFrame(() => {
    const target = ids.map((id) => document.getElementById(id)).find((el) => el !== null);
    target?.focus({ preventScroll: true });
  });

type Props = {
  initial: Booking;
  labels: BookingLabels;
  locale: Locale;
  people: People;
  /** A form to open straight away, for example from the "price" items in the inbox. */
  initialPanel: Panel;
};

/**
 * The booking screen. It runs in the browser only so the buttons can change the booking right away, using the same
 * reducer the API will use later. In this preview nothing is saved: a reload brings back the sample booking.
 */
export function BookingWorkspace({ initial, labels, locale, people, initialPanel }: Props) {
  const [booking, dispatch] = useReducer(bookingReducer, initial);
  const [panel, setPanel] = useState<Panel>(initialPanel);

  // A form that opens takes the keyboard and scrolls into view (without animation for people who asked for less motion).
  useEffect(() => {
    if (!panel) return;
    const field = document.getElementById(firstField[panel]);
    if (!field) return;
    field.focus({ preventScroll: true });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    field.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }, [panel]);

  const close = (from: Open) => {
    setPanel(null);
    focusSoon(opener[from], "booking-title");
  };

  // The price and the deposit each need their own form, so the "next step" button opens it instead of skipping ahead.
  const next = () => {
    if (booking.stage === "request") setPanel("price");
    else if (booking.stage === "accepted" && booking.paid === 0) setPanel("payment");
    else {
      dispatch({ type: "advance", who: ME });
      focusSoon("booking-next", "booking-title");
    }
  };

  const sendPrice = (amount: number, validDays: number) => {
    dispatch({ type: "sendPrice", who: ME, amount, validDays });
    close("price");
  };
  const recordPayment = (amount: number, method: Method) => {
    dispatch({ type: "recordPayment", who: ME, amount, method });
    close("payment");
  };
  const markLost = (reason: LostReason) => {
    dispatch({ type: "markLost", who: ME, reason });
    close("lost");
  };
  const addEntry = (kind: "note" | "call", text: string) => dispatch({ type: "addEntry", who: ME, kind, text });
  const decide = (id: string, state: DocumentItem["state"]) => dispatch({ type: "decide", id, state });

  const lost = booking.stage === "lost";
  const side = "lg:col-start-1";

  return (
    <div className="grid grid-cols-1 gap-5 lg:gap-6">
      <BookingHeader booking={booking} labels={labels} locale={locale} people={people} onNext={next} onLost={() => setPanel("lost")}>
        {panel === "lost" && !lost && <LostForm labels={labels} onSubmit={markLost} onCancel={() => close("lost")} />}
      </BookingHeader>

      {!lost && <StageProgress stage={booking.stage} labels={labels} />}

      {/* One column on phones (money first, because it holds the actions); on wide screens the money panel sits to the right. */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-6">
        <MoneyPanel
          booking={booking}
          labels={labels}
          locale={locale}
          panel={panel}
          onPanel={setPanel}
          onSendPrice={sendPrice}
          onPayment={recordPayment}
          className="lg:col-start-2 lg:row-span-3 lg:row-start-1"
        />
        <TravelersPanel booking={booking} labels={labels} locale={locale} className={side} />
        <DocumentsPanel booking={booking} labels={labels} onDecide={decide} className={side} />
        <HistoryPanel booking={booking} labels={labels} locale={locale} people={people} onAdd={addEntry} className={side} />
      </div>
    </div>
  );
}
