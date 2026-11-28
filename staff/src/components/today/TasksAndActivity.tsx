import Link from "next/link";
import { ArrowRight, CalendarClock, FileText, Hourglass, PhoneCall, Send, type LucideIcon } from "lucide-react";
import { bookings, staff, tasks } from "@/data/sample";
import type { TaskKind } from "@/data/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { ago } from "@/i18n/time";
import { historyText } from "@/components/booking/historyText";
import { Chip } from "@/components/ui/Chip";
import { Avatar, Card } from "@/components/ui/primitives";
import { TimerChip } from "@/components/ui/status";
import { initialsOf } from "@/i18n/format";

const taskIcon: Record<TaskKind, LucideIcon> = { price: Send, priceExpiring: Hourglass, docs: FileText, callback: PhoneCall };

/** "My tasks": what is assigned to the signed-in person, requests waiting longest first. */
export function TaskList({ t }: { t: Dictionary }) {
  const sorted = [...tasks].sort((a, b) => (b.waitingMinutes ?? -1) - (a.waitingMinutes ?? -1));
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
              <li key={task.id}>
                <Link
                  href={task.ref ? `/bookings/${task.ref}` : "/inbox?tab=callbacks"}
                  className="group -mx-2 grid min-h-16 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 rounded-xl px-2 py-3 transition-colors hover:bg-surface sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700">
                    <Icon className="size-[1.15rem]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-navy">{t.today.tasks.kinds[task.kind]}</span>
                    <span className="block truncate text-sm text-ink-muted">
                      {task.ref && (
                        <>
                          <bdi dir="ltr">{task.ref}</bdi>
                          {" · "}
                        </>
                      )}
                      {task.name}
                    </span>
                  </span>
                  {/* Phones: the status sits under the text so the text keeps the full width. */}
                  <span className="col-start-2 justify-self-start sm:col-start-3 sm:justify-self-end">
                    {task.waitingMinutes !== undefined ? (
                      <TimerChip minutes={task.waitingMinutes} timer={t.timer} time={t.common.time} />
                    ) : (
                      <Chip tone="info" Icon={CalendarClock}>
                        {t.today.tasks.dueToday}
                      </Chip>
                    )}
                  </span>
                  <ArrowRight className="hidden size-4 shrink-0 text-ink-muted group-hover:text-navy sm:block rtl:-scale-x-100" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/** The latest things anyone did, taken from the histories of the same bookings the lists show. */
export function ActivityFeed({ t, locale }: { t: Dictionary; locale: Locale }) {
  const events = bookings
    .flatMap((b) => b.history.map((entry) => ({ entry, ref: b.ref, customer: b.customer.name })))
    .sort((a, b) => a.entry.minutesAgo - b.entry.minutesAgo)
    .slice(0, 6);
  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg font-bold text-navy">{t.today.activity.title}</h2>
      {events.length === 0 ? (
        <p className="mt-4 text-ink-muted">{t.today.activity.empty}</p>
      ) : (
        <ol className="mt-4 grid gap-4">
          {events.map(({ entry, ref, customer }) => (
            <li key={`${ref}-${entry.id}`} className="flex gap-3">
              <Avatar size="sm" initials={entry.who ? staff[entry.who].initials : initialsOf(customer)} />
              <div className="min-w-0">
                <p className="text-sm text-navy">{historyText(entry, t, locale, staff)}</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  <Link href={`/bookings/${ref}`} className="font-semibold text-sky-700 hover:underline" dir="ltr">
                    {ref}
                  </Link>
                  {" · "}
                  {ago(entry.minutesAgo, t.common.time)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
