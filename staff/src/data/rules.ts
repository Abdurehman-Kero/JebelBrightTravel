// The preview's business rules as small pure functions (so they can be tested and later moved to the API):
// the reply timer, the saved views of the bookings list, search, and the numbers on the Today cards.

import { ME, SAMPLE_TODAY, stageIndex } from "./core";
import { bookings as sampleBookings } from "./sample";
import type { Booking, ServiceId } from "./types";

export { addDays, balance, nextStage, paidPercent, stageIndex, timerState, type TimerState } from "./core";

export function daysUntil(iso: string, today: string = SAMPLE_TODAY): number {
  return Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
}

/** Travelers whose passport or documents are incomplete, for bookings that already have a deposit and no tickets yet. */
export function travelersMissingDocs(b: Booking): number {
  const i = stageIndex(b.stage);
  if (i < stageIndex("deposit") || i > stageIndex("tickets")) return 0;
  return b.travelers.filter((t) => t.passport.state === "missing" || t.docs.have < t.docs.need).length;
}

export const viewIds = ["all", "mine", "price", "payment", "docs", "departing", "expiring", "visa"] as const;
export type ViewId = (typeof viewIds)[number];

const isDeparting = (b: Booking) => b.departure !== null && b.stage !== "lost" && daysUntil(b.departure) >= 0 && daysUntil(b.departure) <= 14;

export const viewMatches: Record<ViewId, (b: Booking) => boolean> = {
  all: () => true,
  mine: (b) => b.assignee === ME,
  price: (b) => b.stage === "request",
  payment: (b) => b.payment === "unpaid" || b.payment === "partly",
  docs: (b) => travelersMissingDocs(b) > 0,
  departing: isDeparting,
  expiring: (b) => b.stage === "priced" && b.priceValidUntil === SAMPLE_TODAY,
  visa: (b) => b.stage === "visa" && b.travelers.some((t) => t.visa === "progress"),
};

export const serviceIds = ["umrah", "hajj", "flights", "visas", "tours", "hotels", "transport"] as const satisfies readonly ServiceId[];

export type Filters = { view: ViewId; q: string; service: ServiceId | "all" };

/** Reads ?view=&q=&service= from the address; anything unknown falls back to "everything". */
export function parseFilters(params: Record<string, string | string[] | undefined>): Filters {
  const one = (key: string) => {
    const v = params[key];
    return typeof v === "string" ? v : Array.isArray(v) ? (v[0] ?? "") : "";
  };
  const view = one("view");
  const service = one("service");
  return {
    view: (viewIds as readonly string[]).includes(view) ? (view as ViewId) : "all",
    q: one("q").trim().slice(0, 80),
    service: (serviceIds as readonly string[]).includes(service) ? (service as ServiceId) : "all",
  };
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD");

export function filterBookings(list: Booking[], f: Filters): Booking[] {
  const q = norm(f.q);
  const digits = f.q.replace(/\D/g, "");
  return list.filter((b) => {
    if (!viewMatches[f.view](b)) return false;
    if (f.service !== "all" && b.service !== f.service) return false;
    if (!q) return true;
    const text = norm([b.ref, b.customer.name, b.detail, ...b.travelers.map((t) => t.name)].join(" "));
    return text.includes(q) || (digits.length >= 3 && b.customer.phone.replace(/\D/g, "").includes(digits));
  });
}

export function viewCounts(list: Booking[] = sampleBookings): Record<ViewId, number> {
  return Object.fromEntries(viewIds.map((v) => [v, list.filter(viewMatches[v]).length])) as Record<ViewId, number>;
}

/** The numbers on the six cards of the Today screen, worked out from the same bookings the lists show. */
export function todayStats(list: Booking[] = sampleBookings) {
  const price = list.filter(viewMatches.price);
  const departing = list.filter(viewMatches.departing);
  return {
    price: { count: price.length, oldest: Math.max(0, ...price.map((b) => b.waitingMinutes ?? 0)) },
    verify: { count: list.reduce((n, b) => n + b.documents.filter((d) => d.kind === "receipt" && d.state === "check").length, 0) },
    docs: { count: list.reduce((n, b) => n + travelersMissingDocs(b), 0) },
    departures: { count: new Set(departing.map((b) => b.departure)).size, travelers: departing.reduce((n, b) => n + b.travelers.length, 0) },
    expiring: { count: list.filter(viewMatches.expiring).length },
    visas: { count: list.filter(viewMatches.visa).length },
  };
}
