import { BadgeCheck, Ban, CircleAlert, CircleCheck, CircleDot, CircleX, Clock, FileCheck, FileClock, FileQuestion, Inbox, Minus, Plane, Send, Stamp, Ticket, TriangleAlert, Undo2, Wallet, type LucideIcon } from "lucide-react";
import { Chip, type Tone } from "@/components/ui/Chip";
import { StatusText } from "@/components/ui/primitives";
import type { DbPaymentStatus, DbStage, DocumentsState, OfficeLabels, PassportState, TicketState, VisaState } from "./types";

const stageStyle: Record<DbStage, { tone: Tone; Icon: LucideIcon }> = {
  new_request: { tone: "warning", Icon: Inbox },
  price_sent: { tone: "info", Icon: Send },
  pending_payment: { tone: "warning", Icon: Wallet },
  confirmed: { tone: "success", Icon: CircleCheck },
  in_progress: { tone: "info", Icon: CircleDot },
  ready_to_travel: { tone: "success", Icon: BadgeCheck },
  traveling: { tone: "info", Icon: Plane },
  completed: { tone: "success", Icon: BadgeCheck },
  lost: { tone: "neutral", Icon: CircleX },
  cancelled: { tone: "neutral", Icon: Ban },
};
const paymentStyle: Record<DbPaymentStatus, { tone: Tone; Icon: LucideIcon }> = {
  unpaid: { tone: "warning", Icon: CircleAlert },
  partly_paid: { tone: "warning", Icon: CircleDot },
  paid: { tone: "success", Icon: BadgeCheck },
  refund_pending: { tone: "info", Icon: Undo2 },
  refunded: { tone: "neutral", Icon: Undo2 },
};
const passportStyle: Record<PassportState, { tone: Tone; Icon: LucideIcon }> = {
  missing: { tone: "neutral", Icon: Minus },
  expired: { tone: "danger", Icon: TriangleAlert },
  expiring: { tone: "warning", Icon: Clock },
  ok: { tone: "success", Icon: CircleCheck },
};

/** Where a booking is, as a small label with an icon and a word (never colour alone). */
export function StageBadge({ stage, labels }: { stage: DbStage; labels: OfficeLabels }) {
  const { tone, Icon } = stageStyle[stage];
  return (
    <Chip tone={tone} Icon={Icon}>
      {labels.office.stages[stage]}
    </Chip>
  );
}

export function PaymentBadge({ status, labels }: { status: DbPaymentStatus; labels: OfficeLabels }) {
  const { tone, Icon } = paymentStyle[status];
  return (
    <Chip tone={tone} Icon={Icon}>
      {labels.office.payment[status]}
    </Chip>
  );
}

/** A traveler's passport: missing, expired, ending within six months, or fine. */
export function PassportBadge({ state, labels }: { state: PassportState; labels: OfficeLabels }) {
  const { tone, Icon } = passportStyle[state];
  return (
    <Chip tone={tone} Icon={Icon}>
      {labels.office.passport[state]}
    </Chip>
  );
}

/** The paperwork of one traveler, each as an icon and a word: documents, visa, ticket. */
export function DocumentsText({ state, labels }: { state: DocumentsState; labels: OfficeLabels }) {
  const tone = state === "verified" ? "ok" : state === "received" ? "info" : "warn";
  return (
    <StatusText tone={tone} Icon={state === "verified" ? FileCheck : state === "received" ? FileClock : FileQuestion}>
      {labels.office.documents[state]}
    </StatusText>
  );
}
export function VisaText({ state, labels }: { state: VisaState; labels: OfficeLabels }) {
  const tone = state === "approved" ? "ok" : state === "rejected" ? "bad" : state === "not_needed" ? "muted" : "info";
  return (
    <StatusText tone={tone} Icon={state === "rejected" ? CircleX : Stamp}>
      {labels.office.visa[state]}
    </StatusText>
  );
}
export function TicketText({ state, labels }: { state: TicketState; labels: OfficeLabels }) {
  const tone = state === "issued" ? "ok" : state === "not_needed" ? "muted" : "warn";
  return (
    <StatusText tone={tone} Icon={Ticket}>
      {labels.office.ticket[state]}
    </StatusText>
  );
}
