import Link from "next/link";
import { canAccess, type StaffAccess } from "@jebel/shared";
import { ArrowRight, CalendarDays, Clock, FileText, Hourglass, PlaneTakeoff, WalletCards, type LucideIcon } from "lucide-react";
import type { TodayData } from "@/components/bookings/types";
import { timerState } from "@/components/ui/timer";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt, formatNumber } from "@/i18n/format";
import { ago } from "@/i18n/time";

type Stat = { key: string; href: string; Icon: LucideIcon; count: number; title: string; tile: string; note?: { text: string; tone: string } };

const noteTone = { ok: "text-ink-muted", soon: "text-warning", late: "text-danger" } as const;

/**
 * The four numbers at the top of the Dashboard, each opening its list. People without the Payments area see the coming departures in the place of
 * "Payments to verify".
 */
export function StatCards({ t, locale, stats, person }: { t: Dictionary; locale: Locale; stats: TodayData["stats"]; person: StaffAccess }) {
  const c = t.today.cards;
  const payments = canAccess(person, "payments");
  const departures: Stat = {
    key: "departures",
    href: "/bookings?view=departing",
    Icon: PlaneTakeoff,
    count: stats.departures.count,
    title: c.departures.title,
    tile: "bg-emerald-100/70 text-emerald-700",
    note: stats.departures.travelers > 0 ? { text: fmt(c.departures.hint, { n: stats.departures.travelers }), tone: noteTone.ok } : undefined,
  };
  const cards: Stat[] = [
    {
      key: "price",
      href: "/inbox",
      Icon: CalendarDays,
      count: stats.price.count,
      title: c.price.title,
      tile: "bg-blue-100/80 text-royal",
      note: stats.price.count > 0 ? { text: fmt(c.price.hint, { t: ago(stats.price.oldestMinutes, t.common.time) }), tone: noteTone[timerState(stats.price.oldestMinutes)] } : undefined,
    },
    payments ? { key: "verify", href: "/payments", Icon: WalletCards, count: stats.verify.count, title: c.verify.title, tile: "bg-emerald-100/70 text-emerald-700" } : departures,
    { key: "docs", href: "/bookings?view=docs", Icon: FileText, count: stats.docs.count, title: c.docs.title, tile: "bg-orange-100/70 text-orange-600" },
    { key: "expiring", href: "/bookings?view=expiring", Icon: Hourglass, count: stats.expiring.count, title: c.expiring.title, tile: "bg-violet-100 text-violet-600" },
  ];

  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:gap-3.5 xl:grid-cols-4">
      {cards.map(({ key, href, Icon, count, title, tile, note }) => (
        <li key={key} className="min-w-0">
          <Link
            href={href}
            className="group flex h-full min-h-28 flex-col items-start gap-2.5 rounded-2xl bg-white p-3.5 shadow-card ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-pop sm:flex-row sm:items-center sm:gap-3.5 sm:p-4"
          >
            <span className={`grid size-12 shrink-0 place-items-center rounded-2xl sm:size-14 2xl:size-16 ${tile}`}>
              <Icon className="size-6 sm:size-7 2xl:size-8" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-3xl font-bold leading-none text-night">
                <bdi dir="ltr">{formatNumber(count, locale)}</bdi>
              </span>
              <span className="mt-1.5 block text-sm font-semibold leading-snug text-night 2xl:text-[0.95rem]">{title}</span>
              {note && (
                <span className={`mt-1 flex items-center gap-1.5 text-xs font-semibold ${note.tone}`}>
                  <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                  {note.text}
                </span>
              )}
            </span>
            <span className="hidden size-8 shrink-0 place-items-center rounded-full bg-surface text-night transition-colors group-hover:bg-night-btn group-hover:text-white sm:grid xl:hidden min-[90rem]:grid">
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
