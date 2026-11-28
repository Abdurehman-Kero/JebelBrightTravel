// The booking screen's state machine: what each button does to the booking. Pure, so it can be tested, and so the
// same rules can move to the API later (where each action will also check who is asking and what they may do).

import { addDays, nextStage, SAMPLE_TODAY } from "./core";
import type { Booking, HistoryEntry, LostReason, Method, StaffId } from "./types";

export type BookingAction =
  | { type: "advance"; who: StaffId }
  | { type: "sendPrice"; who: StaffId; amount: number; validDays: number }
  | { type: "recordPayment"; who: StaffId; amount: number; method: Method }
  | { type: "addEntry"; who: StaffId; kind: "note" | "call"; text: string }
  | { type: "decide"; id: string; state: "verified" | "rejected" | "check" }
  | { type: "markLost"; who: StaffId; reason: LostReason };

function log(b: Booking, entry: Omit<HistoryEntry, "id" | "minutesAgo">): Booking {
  return { ...b, updatedMinutesAgo: 0, history: [...b.history, { id: `n${b.history.length + 1}`, minutesAgo: 0, ...entry }] };
}

export function bookingReducer(b: Booking, action: BookingAction): Booking {
  if (b.stage === "lost" && action.type !== "decide") return b;

  switch (action.type) {
    case "advance": {
      const next = nextStage(b.stage);
      // The price needs the "send price" form, and the deposit needs a recorded payment: no shortcut around them.
      if (!next || b.stage === "request" || (b.stage === "accepted" && b.paid === 0)) return b;
      const moved = { ...b, stage: next, payment: next === "accepted" && b.payment === "none" ? ("unpaid" as const) : b.payment };
      return log(moved, { kind: "stage", who: action.who, stage: next });
    }
    case "sendPrice": {
      if ((b.stage !== "request" && b.stage !== "priced") || action.amount <= 0) return b;
      const priced = { ...b, quote: action.amount, stage: "priced" as const, priceValidUntil: addDays(SAMPLE_TODAY, action.validDays), waitingMinutes: undefined };
      return log(priced, { kind: "price", who: action.who, amount: action.amount, days: action.validDays });
    }
    case "recordPayment": {
      if (action.amount <= 0) return b;
      const paid = b.paid + action.amount;
      const paidInFull = b.quote !== null && paid >= b.quote;
      let next: Booking = { ...b, paid, payment: paidInFull ? "paid" : "partly" };
      next = log(next, { kind: "payment", who: action.who, amount: action.amount });
      if (b.stage === "accepted") next = log({ ...next, stage: "deposit" }, { kind: "stage", who: action.who, stage: "deposit" });
      return next;
    }
    case "addEntry": {
      const text = action.text.trim();
      return text ? log(b, { kind: action.kind, who: action.who, text }) : b;
    }
    case "decide":
      return { ...b, documents: b.documents.map((d) => (d.id === action.id ? { ...d, state: action.state } : d)) };
    case "markLost":
      return log({ ...b, stage: "lost", lostReason: action.reason }, { kind: "lost", who: action.who, reason: action.reason });
  }
}
