import Link from "next/link";
import { canAccess, type StaffAccess } from "@jebel/shared";
import { CalendarDays, ChevronRight, CircleCheck, FileWarning, Hourglass, Inbox, Stamp, Wallet, type LucideIcon } from "lucide-react";
import type { TodayData } from "@/components/bookings/types";
import { Card } from "@/components/ui/primitives";
import { timerState } from "@/components/ui/timer";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { duration } from "@/i18n/time";

type Tone = "sky" | "warning" | "success" | "danger";

/** The colours of a tile's icon bubble: a calm tone per kind, red or amber when the reply timer says a request is late. */
const bubble: Record<Tone, string> = {
  sky: "bg-sky-50 text-sky-700",
  warning: "bg-warning-50 text-warning",
  success: "bg-success-50 text-success",
  danger: "bg-danger-50 text-danger",
};

type Tile = { key: string; href: string; Icon: LucideIcon; count: number; title: string; note?: string; tone: Tone; ring?: string };

/**
 * What needs attention on the Today screen: small tiles, one per number that is not zero (icon, the number, a short label, one line of
 * detail only where it adds something), each opening its list. When nothing is waiting, one calm message says so. "Payments to verify" is
 * only for people with the Payments area. The reply timer turns the "Need contacting" tile amber and then red, with a word as well as a colour.
 */
export function ActionCards({ t, stats, person }: { t: Dictionary; stats: TodayData["stats"]; person: StaffAccess }) {
  const c = t.today.cards;
  const wait = timerState(stats.price.oldestMinutes);
  const all: Tile[] = [
    {
      key: "price",
      href: "/inbox",
      Icon: Inbox,
      count: stats.price.count,
      title: c.price.title,
      note: `${fmt(c.price.hint, { t: duration(stats.price.oldestMinutes, t.common.time) })}${wait === "ok" ? "" : ` · ${wait === "late" ? t.timer.late : t.timer.soon}`}`,
      tone: wait === "late" ? "danger" : wait === "soon" ? "warning" : "sky",
      ring: wait === "late" ? "ring-danger/40" : wait === "soon" ? "ring-warning/40" : undefined,
    },
    { key: "verify", href: "/payments", Icon: Wallet, count: stats.verify.count, title: c.verify.title, tone: "success" },
    { key: "docs", href: "/bookings?view=docs", Icon: FileWarning, count: stats.docs.count, title: c.docs.title, tone: "warning" },
    { key: "expiring", href: "/bookings?view=expiring", Icon: Hourglass, count: stats.expiring.count, title: c.expiring.title, tone: "warning" },
    { key: "departures", href: "/bookings?view=departing", Icon: CalendarDays, count: stats.departures.count, title: c.departures.title, note: fmt(c.departures.hint, { n: stats.departures.travelers }), tone: "sky" },
    { key: "visas", href: "/bookings?view=visa", Icon: Stamp, count: stats.visas.count, title: c.visas.title, tone: "sky" },
  ];
  const tiles = all.filter((tile) => tile.count > 0 && (tile.key !== "verify" || canAccess(person, "payments")));

  if (tiles.length === 0) {
    return (
      <Card className="flex items-center gap-3 p-4 sm:p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-success-50 text-success">
          <CircleCheck className="size-5.5" aria-hidden="true" />
        </span>
        <p className="min-w-0 font-semibold text-navy">{t.today.allClear}</p>
      </Card>
    );
  }

  return (
    <section aria-labelledby="attention-title">
      <h2 id="attention-title" className="mb-2.5 text-sm font-bold uppercase tracking-wider text-ink-muted">
        {t.today.attentionTitle}
      </h2>
      <ul className="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tiles.map(({ key, href, Icon, count, title, note, tone, ring }) => (
          <li key={key} className="min-w-0">
            <Link
              href={href}
              className={`group flex min-h-[4.5rem] items-center gap-3 rounded-2xl bg-white p-3 shadow-card ring-1 transition duration-200 hover:-translate-y-0.5 hover:shadow-pop hover:ring-sky ${ring ?? "ring-line"}`}
            >
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${bubble[tone]}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-2xl font-bold leading-none text-navy" dir="ltr">
                  {count}
                </span>
                <span className="mt-1 block text-sm font-semibold leading-snug text-navy">{title}</span>
                {note && <span className="block truncate text-xs text-ink-muted">{note}</span>}
              </span>
              <ChevronRight className="size-4 shrink-0 text-ink-muted transition-colors group-hover:text-navy rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
