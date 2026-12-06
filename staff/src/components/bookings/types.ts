import type { Texts } from "@/components/website/types";
import type { ContactLanguage, ContactSource, DbPaymentStatus, DbService, DbStage, DocumentsState, PaymentMethod, PaymentRecordStatus, PassportState, RoomType, TicketState, VisaState } from "@/components/office/types";

// The shapes of the bookings API's answers (a copy: client components must not import `@jebel/shared`).

export const bookingViews = ["all", "mine", "price", "payment", "docs", "departing", "expiring", "visa"] as const;
export type BookingView = (typeof bookingViews)[number];
export type DisplayStage = "request" | "priced" | "accepted" | "deposit" | "documents" | "visa" | "tickets" | "ready" | "traveling" | "completed" | "cancelled" | "lost";
export type LostReason = "price_too_high" | "chose_other_agency" | "changed_plans" | "no_answer" | "other";
export type Person = { id: string; name: string };

export type BookingListItem = {
  reference: string;
  service: DbService;
  summary: string;
  customer: { name: string; phone: string };
  language: ContactLanguage;
  source: ContactSource;
  stage: DbStage;
  step: DisplayStage;
  travelerCount: number;
  paymentStatus: DbPaymentStatus;
  totalSantim: number | null;
  paidSantim: number;
  assignee: Person | null;
  departureDate: string | null;
  updatedAt: string;
  waitingMinutes: number | null;
  contacted: boolean;
  lostReason: LostReason | null;
};
export type BookingList = { view: BookingView; page: number; pageSize: number; total: number; counts: Record<BookingView, number>; items: BookingListItem[] };

export type BookingTraveler = {
  id: string;
  name: string;
  kind: "adult" | "child" | "infant";
  passport: PassportState;
  passportExpiry: string | null;
  roomType: RoomType | null;
  documentsState: DocumentsState;
  visaState: VisaState;
  ticketState: TicketState;
};
export type DocumentKind = "passport" | "photo" | "vaccination" | "visa" | "ticket" | "receipt" | "voucher" | "other";
export type BookingDocument = {
  id: string;
  type: DocumentKind;
  status: "received" | "verified" | "rejected";
  owner: string | null;
  /** The traveler entry of this booking the file belongs to (null: the whole booking). */
  travelerId: string | null;
  name: string | null;
  mimeType: string;
  sizeBytes: number;
  rejectReason: string | null;
  uploadedBy: string | null;
  verifiedBy: string | null;
  createdAt: string;
};
/** A departure the booking could be for (the picker). */
export type DepartureOption = { id: string; date: string | null; level: Texts; seatsLeft: number; status: string };
export type BookingPayment = { id: string; amountSantim: number; method: PaymentMethod; status: PaymentRecordStatus; recordedBy: string | null; verifiedBy: string | null; createdAt: string };
export type TimelineEntry = { id: string; type: "created" | "stage_change" | "note" | "call" | "message" | "file" | "quote" | "payment" | "assignment"; who: Person | null; text: string | null; data: Record<string, unknown> | null; createdAt: string };

export type BookingDetail = {
  reference: string;
  service: DbService;
  summary: string;
  customer: { id: string; name: string; phone: string; language: ContactLanguage };
  source: ContactSource;
  stage: DbStage;
  step: DisplayStage;
  paymentStatus: DbPaymentStatus;
  assignee: Person | null;
  receivedAt: string;
  updatedAt: string;
  waitingMinutes: number | null;
  /** The "contacted" tick (a call, WhatsApp or Telegram), and the way the customer asked for. */
  contactedAt: string | null;
  contactedVia: "call" | "whatsapp" | "telegram" | "other" | null;
  contactedBy: Person | null;
  preferred: "call" | "whatsapp" | "telegram" | null;
  lostReason: LostReason | null;
  cancelReason: string | null;
  trip: { title: Texts; days: number | null } | null;
  departure: { id: string; date: string | null; returnDate: string | null } | null;
  money: {
    totalSantim: number | null;
    depositSantim: number | null;
    paidSantim: number;
    waitingSantim: number;
    quote: { version: number; totalSantim: number; validUntil: string; expired: boolean; sentAt: string | null; status: string } | null;
  };
  /** What the internal price list says for this booking (its departure, the rooms and kinds of the travelers); null without a departure. */
  priceList: { lines: { travelerId: string; name: string; unitSantim: number | null }[]; totalSantim: number | null; complete: boolean; rooms: RoomType[] } | null;
  travelers: BookingTraveler[];
  documents: BookingDocument[];
  payments: BookingPayment[];
  timeline: TimelineEntry[];
};

/** One line of "what happened", for the Dashboard and the full list. */
export type ActivityItem = { id: string; type: TimelineEntry["type"]; who: string | null; reference: string; customer: string; text: string | null; data: Record<string, unknown> | null; createdAt: string };
export type ActivityPage = { page: number; pageSize: number; total: number; items: ActivityItem[] };

export type TodayData = {
  stats: {
    price: { count: number; oldestMinutes: number };
    verify: { count: number };
    docs: { count: number };
    departures: { count: number; travelers: number; withinDays: number };
    expiring: { count: number };
    visas: { count: number };
  };
  tasks: { kind: "price" | "priceExpiring" | "docs"; reference: string; name: string; waitingMinutes: number | null }[];
  /** What the signed-in person finished today. (This and `overview` are missing while an older API is still running.) */
  completed?: { kind: "contacted" | "priced" | "docs"; reference: string; name: string; at: string }[];
  activity: ActivityItem[];
  /** Today at a glance (the agency's day); the active time is the signed-in person's. */
  overview?: { newBookings: number; activities: number; activeMinutes: number };
};

/** The stages in order, as the progress bar shows them. */
export const stageSteps = ["new_request", "price_sent", "pending_payment", "confirmed", "in_progress", "ready_to_travel", "traveling", "completed"] as const satisfies readonly DbStage[];

export const isClosed = (stage: DbStage): boolean => stage === "lost" || stage === "cancelled";

/** Documents, then visas, then tickets: the first part of the checklist that is not done for everyone (mirrors `preparationStep` in the shared package). */
export function checklistStep(travelers: readonly BookingTraveler[]): "documents" | "visa" | "tickets" | "done" {
  if (travelers.some((t) => t.documentsState !== "verified")) return "documents";
  if (travelers.some((t) => t.visaState === "preparing" || t.visaState === "submitted" || t.visaState === "rejected")) return "visa";
  if (travelers.some((t) => t.ticketState === "pending")) return "tickets";
  return "done";
}
