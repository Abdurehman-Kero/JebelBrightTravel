// Shapes of the sample data. They follow the data model in docs/plan/05-architecture.md in a shortened form; the real
// ones will come from `packages/shared` (milestone M2). Money is in whole birr here (the real system stores santim).

export type ServiceId = "umrah" | "hajj" | "flights" | "visas" | "tours" | "hotels" | "transport";

/** The steps of a booking, in order, then the closed state. */
export const stageOrder = ["request", "priced", "accepted", "deposit", "documents", "visa", "tickets", "ready"] as const;
export type StageId = (typeof stageOrder)[number] | "lost";

export type PaymentState = "none" | "unpaid" | "partly" | "paid";
export type Source = "web" | "phone" | "telegram" | "office";
export type CustomerLanguage = "en" | "om" | "am" | "ar" | "so" | "ti";
export type StaffId = "hanan" | "yusuf" | "selam" | "abdulaziz" | "mulu";
export type Role = "sales" | "visa" | "ticketing" | "coordinator" | "finance" | "manager";
export type LostReason = "price" | "agency" | "plans" | "noanswer" | "other";
export type Method = "bank" | "mobile" | "cash";

export type Staff = { id: StaffId; name: string; initials: string; role: Role };

export type Traveler = {
  name: string;
  /** "expiring": valid, but for less than six months after the trip. */
  passport: { state: "ok" | "missing" | "expiring"; expires?: string };
  docs: { have: number; need: number };
  visa: "done" | "progress" | "none";
  ticket: "done" | "none";
};

export type DocumentItem = {
  id: string;
  kind: "passport" | "photo" | "vaccine" | "receipt";
  /** Whose document it is (a traveler, or the payer for a receipt). */
  owner: string;
  state: "verified" | "check" | "rejected";
};

export type HistoryEntry = {
  id: string;
  kind: "created" | "stage" | "price" | "payment" | "call" | "note" | "message" | "lost";
  who: StaffId | null;
  minutesAgo: number;
  /** Text typed by staff (notes, calls, messages). */
  text?: string;
  stage?: StageId;
  amount?: number;
  days?: number;
  source?: Source;
  reason?: LostReason;
};

export type Booking = {
  ref: string;
  service: ServiceId;
  /** What was asked for, in the customer's or the office's words. */
  detail: string;
  customer: { name: string; phone: string; language: CustomerLanguage; source: Source };
  stage: StageId;
  payment: PaymentState;
  /** The price sent to the customer (internal, ETB). */
  quote: number | null;
  /** The price from the internal price list, used to pre-fill the price (ETB). */
  listPrice: number;
  paid: number;
  dueBy: string | null;
  priceValidUntil: string | null;
  departure: string | null;
  days: number | null;
  assignee: StaffId;
  travelers: Traveler[];
  documents: DocumentItem[];
  history: HistoryEntry[];
  updatedMinutesAgo: number;
  /** For a request waiting for a price: minutes since it arrived. */
  waitingMinutes?: number;
  lostReason?: LostReason;
};

export type InboxKind = "price" | "messages" | "callbacks" | "hajj";

export type InboxItem = {
  id: string;
  kind: InboxKind;
  service: ServiceId;
  name: string;
  phone: string;
  language: CustomerLanguage;
  source: Source;
  /** What the customer wrote or asked for. */
  text: string;
  waitingMinutes: number;
  /** price requests: the booking that holds it. */
  ref?: string;
  /** call-backs: the time the customer asked to be called. */
  callbackTime?: string;
  /** Hajj pre-registrations: number of people. */
  people?: number;
};

export type TaskKind = "price" | "priceExpiring" | "docs" | "callback";

export type Task = { id: string; kind: TaskKind; ref: string; name: string; waitingMinutes?: number };
