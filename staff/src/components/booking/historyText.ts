import type { TimelineEntry } from "@/components/bookings/types";
import { reasonText } from "@/components/bookings/reasons";
import type { DbStage } from "@/components/office/types";
import { formatSantim } from "@/components/office/format";
import type { Locale } from "@/i18n/config";
import { fmt, formatDate, isolate } from "@/i18n/format";
import type { BookingLabels } from "./labels";

/** The first name of a staff member, for the history lines ("Hanan sent the price..."). */
const firstName = (name: string): string => name.split(" ")[0] ?? name;

const checklistColumn = { documents: "docs", visa: "visa", tickets: "ticket" } as const;

/** One sentence for a history entry, in the interface language. Typed text (notes, calls) is shown separately. */
export function historyText(entry: TimelineEntry, t: BookingLabels, locale: Locale): string {
  const who = entry.who ? isolate(firstName(entry.who.name), locale) : "";
  const events = t.booking.history.events;
  const data = entry.data ?? {};
  const amount = typeof data.amountSantim === "number" ? isolate(`${formatSantim(data.amountSantim, locale)} ETB`, locale) : "";
  switch (entry.type) {
    case "created":
      return fmt(events.created, { source: t.office.sources[(data.source as keyof typeof t.office.sources | undefined) ?? "web"] });
    case "stage_change": {
      const to = data.to as DbStage | undefined;
      const reason = reasonText(t.office.reports, typeof data.reason === "string" ? data.reason : null);
      if (to === "lost") return fmt(events.lost, { who, reason });
      if (to === "cancelled") return fmt(events.cancelled, { who, reason });
      return fmt(events.stage, { who, stage: t.office.stages[to ?? "new_request"] });
    }
    case "quote":
      return fmt(events.price, { who, amount, days: typeof data.validDays === "number" ? data.validDays : 2 });
    case "payment":
      return fmt(data.status === "verified" ? events.paymentVerified : data.status === "rejected" ? events.paymentRejected : events.payment, { who, amount });
    case "call":
      return data.contacted === true ? fmt(events.contacted, { who, via: t.office.inbox.contact.vias[(data.via as keyof typeof t.office.inbox.contact.vias | undefined) ?? "call"] }) : fmt(events.call, { who });
    case "note": {
      if (data.contacted === false) return fmt(events.contactUndone, { who });
      if ("departure" in data) return data.departure ? fmt(events.departure, { who, date: formatDate(String(data.departure), locale) }) : fmt(events.departureRemoved, { who });
      const step = data.checklist as keyof typeof checklistColumn | undefined;
      return step ? fmt(events.checklist, { who, step: t.booking.travelers.columns[checklistColumn[step]] }) : fmt(events.note, { who });
    }
    case "assignment":
      return fmt(events.assignment, { who });
    case "file": {
      const kindNames = { ...t.booking.documents.kinds, vaccination: t.booking.documents.kinds.vaccine } as Record<string, string>;
      const document = kindNames[String(data.documentType)] ?? String(data.documentType ?? "");
      const action = data.action;
      const sentence = action === "verified" ? events.documentVerified : action === "rejected" ? events.documentRejected : action === "received" ? events.documentReopened : action === "removed" ? events.documentRemoved : events.documentUploaded;
      return fmt(sentence, { who, document });
    }
    case "message":
      return fmt(events.message, { who });
  }
}

