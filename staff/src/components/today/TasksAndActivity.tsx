import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  FileText,
  Hourglass,
  Send,
  type LucideIcon,
} from "lucide-react";
import { historyText } from "@/components/booking/historyText";
import type { TodayData } from "@/components/bookings/types";
import { minutesSinceIso } from "@/components/office/format";
import { Chip } from "@/components/ui/Chip";
import { Avatar, Card } from "@/components/ui/primitives";
import { TimerChip } from "@/components/ui/status";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { ago } from "@/i18n/time";

const taskIcon: Record<TodayData["tasks"][number]["kind"], LucideIcon> = {
  price: Send,
  priceExpiring: Hourglass,
  docs: FileText,
};
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/** "My tasks": what is assigned to the signed-in person, requests waiting longest first. */
export function TaskList({
  t,
  tasks,
}: {
  t: Dictionary;
  tasks: TodayData["tasks"];
}) {
  const all = [...tasks].sort(
    (a, b) => (b.waitingMinutes ?? -1) - (a.waitingMinutes ?? -1),
  );
  // Five is enough for a glance; the rest is one tap away.
  const sorted = all.slice(0, 5);
  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg font-bold text-navy">{t.today.tasks.title}</h2>
      <p className="text-sm text-ink-muted">{t.today.tasks.help}</p>
      {sorted.length === 0 ? (
        <p className="mt-6 text-ink-muted">{t.today.tasks.empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {sorted.map((task) => {
            const Icon = taskIcon[task.kind];
            return (
              <li key={`${task.kind}-${task.reference}`}>
                <Link
                  href={`/bookings/${task.reference}`}
                  className="group -mx-2 grid min-h-16 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 rounded-xl px-2 py-3 transition-colors hover:bg-surface sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
                >
                  <span className="grid grid-cols-1 size-10 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700">
                    <Icon className="size-[1.15rem]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-navy">
                      {t.today.tasks.kinds[task.kind]}
                    </span>
                    <span className="block truncate text-sm text-ink-muted">
                      <bdi dir="ltr">{task.reference}</bdi>
                      {" · "}
                      <bdi dir="auto">{task.name}</bdi>
                    </span>
                  </span>
                  {/* Phones: the status sits under the text so the text keeps the full width. */}
                  <span className="col-start-2 justify-self-start sm:col-start-3 sm:justify-self-end">
                    {task.waitingMinutes !== null ? (
                      <TimerChip
                        minutes={task.waitingMinutes}
                        timer={t.timer}
                        time={t.common.time}
                      />
                    ) : (
                      <Chip tone="info" Icon={CalendarClock}>
                        {t.today.tasks.dueToday}
                      </Chip>
                    )}
                  </span>
                  <ArrowRight
                    className="hidden size-4 shrink-0 text-ink-muted group-hover:text-navy sm:block rtl:-scale-x-100"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {all.length > 5 && (
        <Link
          href="/bookings?view=mine"
          className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-sky-700 hover:underline"
        >
          {t.today.tasks.all}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
      )}
    </Card>
  );
}

/** The latest things anyone did, taken from the histories of the bookings. */
export function ActivityFeed({
  t,
  locale,
  activity,
}: {
  t: Dictionary;
  locale: Locale;
  activity: TodayData["activity"];
}) {
  const events = activity.slice(0, 5);
  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg font-bold text-navy">{t.today.activity.title}</h2>
      {events.length === 0 ? (
        <p className="mt-4 text-ink-muted">{t.today.activity.empty}</p>
      ) : (
        <ol className="mt-4 grid grid-cols-1 gap-4">
          {events.map((event) => (
            <li key={event.id} className="flex gap-3">
              <Avatar
                size="sm"
                initials={initialsOf(event.who ?? event.customer)}
              />
              <div className="min-w-0">
                <p dir="auto" className="text-sm text-navy">
                  {historyText(
                    {
                      id: event.id,
                      type: event.type,
                      who: event.who ? { id: "", name: event.who } : null,
                      text: event.text,
                      data: event.data,
                      createdAt: event.createdAt,
                    },
                    t,
                    locale,
                  )}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  <Link
                    href={`/bookings/${event.reference}`}
                    className="font-semibold text-sky-700 hover:underline"
                    dir="ltr"
                  >
                    {event.reference}
                  </Link>
                  {" · "}
                  {ago(minutesSinceIso(event.createdAt), t.common.time)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
