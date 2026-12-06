import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Texts } from "@/components/website/types";

/** The texts the back-office screens need. Client components get only these parts of the dictionary. */
export type OfficeLabels = { office: Dictionary["office"]; services: Dictionary["services"]; auth: Pick<Dictionary["auth"], "errors"> };

// The shapes of the API's answers (a copy: client components must not import `@jebel/shared`).
export type DbService = "umrah" | "hajj" | "visa" | "flight" | "tour" | "hotel" | "transport";
export type DbStage = keyof Dictionary["office"]["stages"];
export type DbPaymentStatus = keyof Dictionary["office"]["payment"];
export type PassportState = keyof Dictionary["office"]["passport"];
export type DocumentsState = keyof Dictionary["office"]["documents"];
export type VisaState = keyof Dictionary["office"]["visa"];
export type TicketState = keyof Dictionary["office"]["ticket"];
export type RoomType = keyof Dictionary["office"]["rooms"];
export type PaymentMethod = keyof Dictionary["office"]["methods"];
export type ContactLanguage = keyof Dictionary["office"]["languages"];
export type ContactSource = keyof Dictionary["office"]["sources"];
export type PaymentRecordStatus = "submitted" | "verified" | "rejected";

export type CustomerListItem = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  language: ContactLanguage;
  source: ContactSource;
  bookingCount: number;
  travelerCount: number;
  lastBooking: { requestReceivedAt: string; reference: string; serviceKey: DbService; stage: DbStage } | null;
};
export type CustomersPage = { total: number; page: number; pageSize: number; items: CustomerListItem[] };

export type CustomerTraveler = {
  id: string;
  fullName: string;
  gender: "male" | "female" | null;
  relation: string | null;
  nationality: string | null;
  dateOfBirth: string | null;
  passportNumber: string | null;
  passportExpiry: string | null;
  passport: PassportState;
};
export type CustomerBooking = {
  reference: string;
  service: DbService;
  stage: DbStage;
  paymentStatus: DbPaymentStatus;
  travelers: number;
  totalSantim: number | null;
  paidSantim: number;
  requestReceivedAt: string;
  departureDate: string | null;
  package: Texts | null;
};
export type CustomerDetail = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  language: ContactLanguage;
  city: string | null;
  country: string | null;
  source: ContactSource;
  notes: string | null;
  consentAt: string | null;
  createdAt: string;
  travelers: CustomerTraveler[];
  bookings: CustomerBooking[];
};

/** What a traveler can still be missing before they travel. */
export type Paperwork = "passport" | "documents" | "visa" | "ticket";

export type DepartureListItem = {
  id: string;
  service: "umrah" | "hajj";
  level: Texts;
  date: string;
  returnDate: string | null;
  status: string;
  capacity: number;
  seatsHeld: number;
  seatsSold: number;
  seatsLeft: number;
  bookings: number;
  travelers: number;
  /** Travelers with nothing missing: passport, documents, visa and ticket. */
  readyTravelers: number;
  groupLeaderName: string | null;
};
export type DepartureDetail = Omit<DepartureListItem, "bookings" | "travelers"> & {
  groupLeaderPhone: string | null;
  outbound: string | null;
  inbound: string | null;
  flightNotes: string | null;
  prices: { roomType: RoomType | null; adultSantim: number; childSantim: number | null; infantSantim: number | null }[];
  bookings: { reference: string; customer: { id: string; name: string; phone: string }; stage: DbStage; paymentStatus: DbPaymentStatus; travelers: number; totalSantim: number | null; paidSantim: number }[];
  travelers: { id: string; reference: string; fullName: string; kind: "adult" | "child" | "infant"; gender: "male" | "female" | null; roomType: RoomType | null; passportNumber: string | null; passportExpiry: string | null; passport: PassportState; documents: DocumentsState; visa: VisaState; ticket: TicketState; needs: Paperwork[] }[];
};

export type MoneySummary = { totalSantim: number; byMethod: Record<PaymentMethod, number> };
export type PaymentItem = {
  id: string;
  reference: string;
  service: DbService;
  customer: string;
  bookingTotalSantim: number | null;
  amountSantim: number;
  method: PaymentMethod;
  channel: string | null;
  payerName: string | null;
  transactionRef: string | null;
  status: PaymentRecordStatus;
  recordedBy: string | null;
  recordedById: string | null;
  verifiedBy: string | null;
  rejectReason: string | null;
  paidAt: string | null;
  createdAt: string;
  verifiedAt: string | null;
};
export type PaymentsPage = { status: PaymentRecordStatus; total: number; page: number; pageSize: number; items: PaymentItem[]; summary: { counts: Record<PaymentRecordStatus, number>; today: MoneySummary; month: MoneySummary } };

export type ReportData = {
  period: { from: string; to: string };
  requests: number;
  won: number;
  lost: number;
  cancelled: number;
  open: number;
  conversionRate: number | null;
  lostByReason: Record<string, number>;
  avgMinutesToPrice: number | null;
  wonValueSantim: number;
  revenue: MoneySummary;
  byService: { service: string; requests: number; won: number; lost: number; wonValueSantim: number }[];
  byMonth: { month: string; requests: number; won: number; revenueSantim: number }[];
  outstandingSantim: number;
  departureLoad: { id: string; level: Texts; date: string; capacity: number; seatsHeld: number; seatsSold: number }[];
  workload: { staff: string | null; open: number }[];
};

export type InboxTab = "price" | "hajj" | "followup" | "messages" | "sent";
export type InboxCounts = { price: number; hajj: number; followup: number; messages: number; sent: number; waiting: number };
/** A request from the website (or any booking request), as the Inbox shows it. */
export type InboxRequest = {
  id: string;
  kind: "request";
  reference: string;
  service: DbService;
  name: string;
  phone: string;
  language: ContactLanguage;
  source: ContactSource;
  summary: string;
  callTime: "any" | "morning" | "afternoon" | "evening";
  /** How the visitor asked to be reached on the website form. */
  preferred: "call" | "whatsapp" | "telegram";
  /** The "contacted" tick: when, how and by whom (all null until staff reach the customer). */
  contactedAt: string | null;
  contactedVia: "call" | "whatsapp" | "telegram" | "other" | null;
  contactedBy: { id: string; name: string } | null;
  receivedAt: string;
  waitingMinutes: number;
  assignee: { id: string; name: string } | null;
  totalSantim: number | null;
  priceSentAt: string | null;
};
/** A message someone sent from the contact form. */
export type InboxMessage = { id: string; kind: "message"; name: string; phone: string; service: DbService | null; summary: string; language: ContactLanguage; receivedAt: string; waitingMinutes: number; assignee: { id: string; name: string } | null };
export type InboxPage = { tab: InboxTab; counts: InboxCounts; items: (InboxRequest | InboxMessage)[] };
