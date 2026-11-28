import Link from "next/link";
import { Search } from "lucide-react";
import { serviceIds, type Filters, viewCounts, viewIds } from "@/data/rules";
import { ME, staff } from "@/data/sample";
import type { Booking } from "@/data/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt, formatDate } from "@/i18n/format";
import { ago } from "@/i18n/time";
import { serviceIcon } from "@/components/ui/serviceIcons";
import { Avatar } from "@/components/ui/primitives";
import { PaymentChip, StageChip } from "@/components/ui/status";

/** The address of the list with some filters: only what differs from "everything" is written. */
export function bookingsHref(f: Filters): string {
  const params = new URLSearchParams();
  if (f.view !== "all") params.set("view", f.view);
  if (f.q) params.set("q", f.q);
  if (f.service !== "all") params.set("service", f.service);
  const query = params.toString();
  return query ? `/bookings?${query}` : "/bookings";
}

/** The saved views as pills, each with its count. Switching a view keeps the search and the service filter. */
export function ViewTabs({ t, filters }: { t: Dictionary; filters: Filters }) {
  const counts = viewCounts();
  return (
    <nav aria-label={t.bookings.viewsLabel}>
      <ul className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {viewIds.map((view) => {
          const active = view === filters.view;
          return (
            <li key={view} className="shrink-0">
              <Link
                href={bookingsHref({ ...filters, view })}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-colors ${
                  active ? "bg-navy text-white ring-navy" : "bg-white text-navy ring-line hover:ring-sky"
                }`}
              >
                {t.bookings.views[view]}
                <span className={`rounded-full px-2 text-xs font-bold ${active ? "bg-white/20 text-white" : "bg-surface text-ink-muted"}`} dir="ltr">
                  {counts[view]}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Search and the service filter: a plain GET form, so the address always says what you are looking at. */
export function FilterBar({ t, filters, autoFocus }: { t: Dictionary; filters: Filters; autoFocus: boolean }) {
  const active = filters.q !== "" || filters.service !== "all";
  const field = "h-11 rounded-xl border border-line bg-white px-4 text-navy";
  return (
    <form action="/bookings" role="search" className="flex flex-wrap items-end gap-3">
      {filters.view !== "all" && <input type="hidden" name="view" value={filters.view} />}
      <div className="min-w-[14rem] flex-1">
        <label htmlFor="bk-search" className="block text-sm font-semibold text-navy">
          {t.bookings.search}
        </label>
        <div className="relative mt-1.5">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-[1.15rem] -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            id="bk-search"
            type="search"
            name="q"
            defaultValue={filters.q}
            autoFocus={autoFocus}
            placeholder={t.bookings.searchPlaceholder}
            className={`${field} w-full ps-11`}
          />
        </div>
      </div>
      <div>
        <label htmlFor="bk-service" className="block text-sm font-semibold text-navy">
          {t.bookings.service}
        </label>
        <select id="bk-service" name="service" defaultValue={filters.service} className={`${field} mt-1.5 min-w-44`}>
          <option value="all">{t.bookings.allServices}</option>
          {serviceIds.map((s) => (
            <option key={s} value={s}>
              {t.services[s]}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="h-11 rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800">
        {t.bookings.apply}
      </button>
      {active && (
        <Link href={bookingsHref({ ...filters, q: "", service: "all" })} className="inline-flex h-11 items-center px-2 font-semibold text-sky-700 hover:underline">
          {t.bookings.clear}
        </Link>
      )}
    </form>
  );
}

function Assignee({ booking, t }: { booking: Booking; t: Dictionary }) {
  const person = staff[booking.assignee];
  return (
    <span className="inline-flex items-center gap-2">
      <Avatar size="sm" initials={person.initials} />
      <span className="truncate">{booking.assignee === ME ? t.common.you : person.name.split(" ")[0]}</span>
    </span>
  );
}

/** Desktop: a table whose whole row opens the booking. Phones: one card per booking. */
export function BookingsResults({ t, locale, list }: { t: Dictionary; locale: Locale; list: Booking[] }) {
  if (list.length === 0) return <p className="rounded-2xl bg-white p-6 text-ink-muted shadow-card ring-1 ring-line">{t.bookings.empty}</p>;
  const c = t.bookings.columns;
  const head = "px-4 py-3 text-start text-xs font-semibold uppercase tracking-wider text-ink-muted";

  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-surface">
            <tr>
              <th scope="col" className={head}>{c.ref}</th>
              <th scope="col" className={head}>{c.customer}</th>
              <th scope="col" className={head}>{c.trip}</th>
              <th scope="col" className={head}>{c.stage}</th>
              <th scope="col" className={head}>{c.payment}</th>
              <th scope="col" className={`${head} hidden xl:table-cell`}>{c.assignee}</th>
              <th scope="col" className={`${head} hidden 2xl:table-cell`}>{c.updated}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((b) => {
              const Icon = serviceIcon[b.service];
              return (
                <tr key={b.ref} className="relative transition-colors hover:bg-surface">
                  <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-navy">
                    <Link href={`/bookings/${b.ref}`} className="after:absolute after:inset-0" dir="ltr">
                      {b.ref}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-navy">{b.customer.name}</p>
                    <p className="text-xs text-ink-muted" dir="ltr">{b.customer.phone}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="flex items-center gap-2 text-navy">
                      <Icon className="size-4 shrink-0 text-sky-700" aria-hidden="true" />
                      {b.detail}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {fmt(t.common.travelers, { n: b.travelers.length })}
                      {b.departure && <> · {formatDate(b.departure, locale)}</>}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <StageChip stage={b.stage} label={t.stages[b.stage]} />
                  </td>
                  <td className="px-4 py-3.5">
                    <PaymentChip state={b.payment} label={t.payments[b.payment]} />
                  </td>
                  <td className="hidden px-4 py-3.5 xl:table-cell">
                    <Assignee booking={b} t={t} />
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3.5 text-ink-muted 2xl:table-cell">{ago(b.updatedMinutesAgo, t.common.time)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="grid grid-cols-1 gap-3 md:hidden">
        {list.map((b) => {
          const Icon = serviceIcon[b.service];
          return (
            <li key={b.ref} className="relative rounded-2xl bg-white p-4 shadow-card ring-1 ring-line transition-colors hover:ring-sky">
              <div className="flex items-start justify-between gap-3">
                <Link href={`/bookings/${b.ref}`} className="font-bold text-navy after:absolute after:inset-0 after:rounded-2xl" dir="ltr">
                  {b.ref}
                </Link>
                <StageChip stage={b.stage} label={t.stages[b.stage]} />
              </div>
              <p className="mt-2 font-semibold text-navy">{b.customer.name}</p>
              <p className="mt-0.5 flex items-center gap-2 text-sm text-ink-muted">
                <Icon className="size-4 shrink-0 text-sky-700" aria-hidden="true" />
                {b.detail}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <PaymentChip state={b.payment} label={t.payments[b.payment]} />
                <span className="flex items-center gap-3 text-xs text-ink-muted">
                  <Assignee booking={b} t={t} />
                  <span>{ago(b.updatedMinutesAgo, t.common.time)}</span>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
