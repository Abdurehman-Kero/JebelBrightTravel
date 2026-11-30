import Link from "next/link";
import { canAccess, type StaffAccess } from "@jebel/shared";
import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  FileWarning,
  Hourglass,
  Inbox,
  Stamp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { TodayData } from "@/components/bookings/types";
import { Chip } from "@/components/ui/Chip";
import { Card } from "@/components/ui/primitives";
import { timerState, type TimerState } from "@/components/ui/timer";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { duration } from "@/i18n/time";

/**
 * What needs attention on the Today screen: only the numbers that are not zero, each a card that opens the matching list. When nothing is
 * waiting, one calm message says so. "Payments to verify" is only for people who have the Payments area (the CEO, and staff the CEO gave it to).
 * "Need a price" is the only urgent one: it turns amber and then red with the reply timer, with a word as well as a colour.
 */
export function ActionCards({
  t,
  stats,
  person,
}: {
  t: Dictionary;
  stats: TodayData["stats"];
  person: StaffAccess;
}) {
  const c = t.today.cards;
  const priceState = timerState(stats.price.oldestMinutes);
  const allCards: {
    key: string;
    href: string;
    Icon: LucideIcon;
    count: number;
    title: string;
    hint: string;
    urgency?: TimerState;
  }[] = [
    {
      key: "price",
      href: "/inbox",
      Icon: Inbox,
      count: stats.price.count,
      title: c.price.title,
      hint: fmt(c.price.hint, {
        t: duration(stats.price.oldestMinutes, t.common.time),
      }),
      urgency: priceState,
    },
    {
      key: "verify",
      href: "/payments",
      Icon: Wallet,
      count: stats.verify.count,
      title: c.verify.title,
      hint: c.verify.hint,
    },
    {
      key: "docs",
      href: "/bookings?view=docs",
      Icon: FileWarning,
      count: stats.docs.count,
      title: c.docs.title,
      hint: c.docs.hint,
    },
    {
      key: "departures",
      href: "/bookings?view=departing",
      Icon: CalendarDays,
      count: stats.departures.count,
      title: c.departures.title,
      hint: fmt(c.departures.hint, { n: stats.departures.travelers }),
    },
    {
      key: "expiring",
      href: "/bookings?view=expiring",
      Icon: Hourglass,
      count: stats.expiring.count,
      title: c.expiring.title,
      hint: c.expiring.hint,
    },
    {
      key: "visas",
      href: "/bookings?view=visa",
      Icon: Stamp,
      count: stats.visas.count,
      title: c.visas.title,
      hint: c.visas.hint,
    },
  ];
  const cards = allCards.filter(
    (card) =>
      card.count > 0 &&
      (card.key !== "verify" || canAccess(person, "payments")),
  );

  if (cards.length === 0) {
    return (
      <Card className="flex items-center gap-4 p-5 sm:p-6">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-success-50 text-success">
          <CircleCheck className="size-6" aria-hidden="true" />
        </span>
        <p className="text-lg font-semibold text-navy">{t.today.allClear}</p>
      </Card>
    );
  }

  return (
    <section aria-labelledby="attention-title">
      <h2 id="attention-title" className="mb-3 text-lg font-bold text-navy">
        {t.today.attentionTitle}
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {cards.map(({ key, href, Icon, count, title, hint, urgency }) => {
          const late = count > 0 && urgency === "late";
          const soon = count > 0 && urgency === "soon";
          return (
            <li key={key}>
              <Link
                href={href}
                className={`group flex h-full flex-col gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 transition duration-200 hover:-translate-y-0.5 hover:shadow-pop sm:gap-4 sm:p-5 ${
                  late
                    ? "ring-danger/40 hover:ring-danger"
                    : soon
                      ? "ring-warning/40 hover:ring-warning"
                      : "ring-line hover:ring-sky"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`grid size-11 place-items-center rounded-xl ${late ? "bg-danger-50 text-danger" : soon ? "bg-warning-50 text-warning" : "bg-sky-50 text-sky-700"}`}
                  >
                    <Icon className="size-[1.4rem]" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="size-5 text-ink-muted transition-colors group-hover:text-navy rtl:-scale-x-100"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p
                    className={`text-4xl font-bold leading-none ${count === 0 ? "text-ink-muted" : "text-navy"}`}
                    dir="ltr"
                  >
                    {count}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-navy sm:text-base">
                    {title}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-muted">{hint}</p>
                </div>
                {late && <Chip tone="danger">{t.timer.late}</Chip>}
                {soon && <Chip tone="warning">{t.timer.soon}</Chip>}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
