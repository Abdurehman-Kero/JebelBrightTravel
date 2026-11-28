import type { HistoryEntry, Staff, StaffId } from "@/data/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt, formatNumber, isolate } from "@/i18n/format";

type Labels = Pick<Dictionary, "sources" | "stages"> & { booking: Pick<Dictionary["booking"], "history" | "lost"> };

/** The staff members a screen needs to name (sent to the browser, so only what is shown). */
export type People = Record<StaffId, Pick<Staff, "name" | "initials" | "role">>;

/** The first name of a staff member, for the history lines ("Hanan sent the price..."). */
export const firstName = (people: People, id: StaffId): string => people[id].name.split(" ")[0];

/** One sentence for a history entry, in the interface language. Typed text (notes, calls) is shown separately. */
export function historyText(e: HistoryEntry, t: Labels, locale: Locale, people: People): string {
  const who = e.who ? isolate(firstName(people, e.who), locale) : "";
  const events = t.booking.history.events;
  const amount = e.amount !== undefined ? isolate(`${formatNumber(e.amount, locale)} ETB`, locale) : "";
  switch (e.kind) {
    case "created":
      return fmt(events.created, { source: t.sources[e.source ?? "web"] });
    case "stage":
      return fmt(events.stage, { who, stage: t.stages[e.stage ?? "request"] });
    case "price":
      return fmt(events.price, { who, amount, days: e.days ?? 1 });
    case "payment":
      return fmt(events.payment, { who, amount });
    case "call":
      return fmt(events.call, { who });
    case "note":
      return fmt(events.note, { who });
    case "message":
      return fmt(events.message, { who });
    case "lost":
      return fmt(events.lost, { who, reason: t.booking.lost.reasons[e.reason ?? "other"] });
  }
}
