import Link from "next/link";
import { ArrowRight, CalendarDays, FileWarning, Hourglass, Inbox, Stamp, Wallet, type LucideIcon } from "lucide-react";
import { timerState, type TimerState, todayStats } from "@/data/rules";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { duration } from "@/i18n/time";
import { Chip } from "@/components/ui/Chip";

type Stats = ReturnType<typeof todayStats>;

/**
 * The six cards of the Today screen: each is a number you can act on and opens the matching filtered list.
 * "Need a price" is the only urgent one: it turns amber and then red with the reply timer, with a word as well as a colour.
 */
export function ActionCards({ t, stats }: { t: Dictionary; stats: Stats }) {
  const c = t.today.cards;
  const priceState = timerState(stats.price.oldest);
  const cards: { key: string; href: string; Icon: LucideIcon; count: number; title: string; hint: string; urgency?: TimerState }[] = [
    { key: "price", href: "/inbox", Icon: Inbox, count: stats.price.count, title: c.price.title, hint: fmt(c.price.hint, { t: duration(stats.price.oldest, t.common.time) }), urgency: priceState },
    { key: "verify", href: "/bookings?view=payment", Icon: Wallet, count: stats.verify.count, title: c.verify.title, hint: c.verify.hint },
    { key: "docs", href: "/bookings?view=docs", Icon: FileWarning, count: stats.docs.count, title: c.docs.title, hint: c.docs.hint },
    { key: "departures", href: "/bookings?view=departing", Icon: CalendarDays, count: stats.departures.count, title: c.departures.title, hint: fmt(c.departures.hint, { n: stats.departures.travelers }) },
    { key: "expiring", href: "/bookings?view=expiring", Icon: Hourglass, count: stats.expiring.count, title: c.expiring.title, hint: c.expiring.hint },
    { key: "visas", href: "/bookings?view=visa", Icon: Stamp, count: stats.visas.count, title: c.visas.title, hint: c.visas.hint },
  ];

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      {cards.map(({ key, href, Icon, count, title, hint, urgency }) => {
        const late = count > 0 && urgency === "late";
        const soon = count > 0 && urgency === "soon";
        return (
          <li key={key}>
            <Link
              href={href}
              className={`group flex h-full flex-col gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 transition duration-200 hover:-translate-y-0.5 hover:shadow-pop sm:gap-4 sm:p-5 ${
                late ? "ring-danger/40 hover:ring-danger" : soon ? "ring-warning/40 hover:ring-warning" : "ring-line hover:ring-sky"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`grid size-11 place-items-center rounded-xl ${late ? "bg-danger-50 text-danger" : soon ? "bg-warning-50 text-warning" : "bg-sky-50 text-sky-700"}`}>
                  <Icon className="size-[1.4rem]" aria-hidden="true" />
                </span>
                <ArrowRight className="size-5 text-ink-muted transition-colors group-hover:text-navy rtl:-scale-x-100" aria-hidden="true" />
              </div>
              <div>
                <p className={`text-4xl font-bold leading-none ${count === 0 ? "text-ink-muted" : "text-navy"}`} dir="ltr">
                  {count}
                </p>
                <p className="mt-2 text-sm font-semibold text-navy sm:text-base">{title}</p>
                <p className="mt-0.5 text-sm text-ink-muted">{count === 0 ? t.today.clear : hint}</p>
              </div>
              {late && <Chip tone="danger">{t.timer.late}</Chip>}
              {soon && <Chip tone="warning">{t.timer.soon}</Chip>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
