import Link from "next/link";
import { Phone, PlusCircle, Send } from "lucide-react";
import { inbox } from "@/data/sample";
import type { InboxItem, InboxKind } from "@/data/types";
import { customerLanguageNames } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";
import { duration } from "@/i18n/time";
import { Chip } from "@/components/ui/Chip";
import { serviceIcon } from "@/components/ui/serviceIcons";
import { TimerChip } from "@/components/ui/status";
import { Card } from "@/components/ui/primitives";

export const inboxKinds = ["price", "messages", "callbacks", "hajj"] as const satisfies readonly InboxKind[];

export const countByKind = (): Record<InboxKind, number> =>
  Object.fromEntries(inboxKinds.map((k) => [k, inbox.filter((i) => i.kind === k).length])) as Record<InboxKind, number>;

/** The inbox sections as tabs (links, so the address says which one is open). */
export function InboxTabs({ t, tab }: { t: Dictionary; tab: InboxKind }) {
  const counts = countByKind();
  return (
    <nav aria-label={t.inbox.tabsLabel}>
      <ul className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {inboxKinds.map((kind) => {
          const active = kind === tab;
          return (
            <li key={kind} className="shrink-0">
              <Link
                href={`/inbox?tab=${kind}`}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-colors ${
                  active ? "bg-navy text-white ring-navy" : "bg-white text-navy ring-line hover:ring-sky"
                }`}
              >
                {t.inbox.tabs[kind]}
                <span className={`rounded-full px-2 text-xs font-bold ${active ? "bg-white/20 text-white" : "bg-surface text-ink-muted"}`} dir="ltr">
                  {counts[kind]}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ItemCard({ item, t }: { item: InboxItem; t: Dictionary }) {
  const Icon = serviceIcon[item.service];
  const i = t.inbox;
  const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors";
  return (
    <li>
      {/* A grid so one set of elements can sit differently: on phones the waiting time goes under the name and the text
          gets the full width; from `sm` the time is at the end of the first row and the text lines up with the name. */}
      <Card className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-3 p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-4 sm:p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 self-center">
          <p className="font-bold text-navy">{item.name}</p>
          <a href={`tel:${item.phone.replace(/\s/g, "")}`} className="text-sm text-sky-700 hover:underline" dir="ltr">
            {item.phone}
          </a>
        </div>
        <div className="col-start-2 justify-self-start sm:col-start-3 sm:row-start-1 sm:self-center sm:justify-self-end">
          {item.kind === "price" ? (
            <TimerChip minutes={item.waitingMinutes} timer={t.timer} time={t.common.time} />
          ) : (
            <Chip tone="neutral">{fmt(i.waiting, { t: duration(item.waitingMinutes, t.common.time) })}</Chip>
          )}
        </div>
        <div className="col-span-full min-w-0 sm:col-span-2 sm:col-start-2">
          <p dir="auto" className="text-navy">
            {item.text}
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
            <span>{fmt(i.from, { source: t.sources[item.source] })}</span>
            <span>{fmt(i.language, { language: customerLanguageNames[item.language] })}</span>
            {item.people !== undefined && <span>{fmt(i.people, { n: item.people })}</span>}
            {item.callbackTime && <span>{fmt(i.callbackAt, { time: item.callbackTime })}</span>}
          </p>
        </div>
        <div className="col-span-full flex flex-wrap gap-2 sm:col-span-2 sm:col-start-2">
          {item.kind === "price" && item.ref ? (
            <>
              <Link href={`/bookings/${item.ref}?action=price`} className={`${button} bg-navy text-white hover:bg-navy-800`}>
                <Send className="size-4.5" aria-hidden="true" />
                {i.sendPrice}
              </Link>
              <Link href={`/bookings/${item.ref}`} className={`${button} bg-white text-navy ring-1 ring-line hover:ring-sky`}>
                {t.common.open}
              </Link>
            </>
          ) : (
            <>
              <a href={`tel:${item.phone.replace(/\s/g, "")}`} className={`${button} bg-navy text-white hover:bg-navy-800`}>
                <Phone className="size-4.5" aria-hidden="true" />
                <span>{t.inbox.call}</span>
              </a>
              <Link href="/new-booking" className={`${button} bg-white text-navy ring-1 ring-line hover:ring-sky`}>
                <PlusCircle className="size-4.5" aria-hidden="true" />
                {t.common.newBooking}
              </Link>
            </>
          )}
        </div>
      </Card>
    </li>
  );
}

/** Items of one section, waiting longest first. */
export function InboxList({ t, tab }: { t: Dictionary; tab: InboxKind }) {
  const items = inbox.filter((i) => i.kind === tab).sort((a, b) => b.waitingMinutes - a.waitingMinutes);
  if (items.length === 0) return <p className="rounded-2xl bg-white p-6 text-ink-muted shadow-card ring-1 ring-line">{t.inbox.empty}</p>;
  return (
    <ul className="grid grid-cols-1 gap-3 sm:gap-4">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} t={t} />
      ))}
    </ul>
  );
}
