import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt, formatDate } from "@/i18n/format";
import { ago } from "@/i18n/time";
import { minutesSinceIso } from "@/components/office/format";
import { PaymentBadge, StageBadge } from "@/components/office/chips";
import { Pager } from "@/components/office/Pager";
import type { DbService, OfficeLabels } from "@/components/office/types";
import { Avatar } from "@/components/ui/primitives";
import { serviceIcon } from "@/components/ui/serviceIcons";
import { serviceLabelKey } from "@/components/website/types";
import { bookingViews, type BookingList, type BookingListItem, type BookingView } from "./types";

export const serviceFilters = ["umrah", "hajj", "flight", "visa", "tour", "hotel", "transport"] as const satisfies readonly DbService[];
export type Filters = { view: BookingView; q: string; service: DbService | "all"; page: number };

/** Reads ?view=&q=&service=&page= from the address; anything unknown falls back to "everything". */
export function parseFilters(params: Record<string, string | string[] | undefined>): Filters {
  const one = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : Array.isArray(value) ? (value[0] ?? "") : "";
  };
  const view = one("view");
  const service = one("service");
  const page = Number.parseInt(one("page"), 10);
  return {
    view: (bookingViews as readonly string[]).includes(view) ? (view as BookingView) : "all",
    q: one("q").trim().slice(0, 80),
    service: (serviceFilters as readonly string[]).includes(service) ? (service as DbService) : "all",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/** The address of the list with some filters: only what differs from "everything" is written. */
export function bookingsHref(f: Filters): string {
  const params = new URLSearchParams();
  if (f.view !== "all") params.set("view", f.view);
  if (f.q) params.set("q", f.q);
  if (f.service !== "all") params.set("service", f.service);
  if (f.page > 1) params.set("page", String(f.page));
  const query = params.toString();
  return query ? `/bookings?${query}` : "/bookings";
}

/** The API address for the same filters. */
export const bookingsApiPath = (f: Filters): string => {
  const params = new URLSearchParams({ view: f.view, page: String(f.page) });
  if (f.q) params.set("q", f.q);
  if (f.service !== "all") params.set("service", f.service);
  return `/api/staff/bookings?${params.toString()}`;
};

/** What shows that a row opens: the arrow, which leans toward the end on hover and mirrors in right-to-left, and the focus ring on the row. */
const rowArrow = "size-5 shrink-0 text-ink-muted transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-sky-700 group-focus-within:text-sky-700 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";
const rowLink = "focus-visible:outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-sky-700";

const officeLabels = (t: Dictionary): OfficeLabels => ({ office: t.office, services: t.services, auth: t.auth });

/** The saved views as pills, each with its count. Switching a view keeps the search and the service filter. */
export function ViewTabs({ t, filters, counts }: { t: Dictionary; filters: Filters; counts: Record<BookingView, number> }) {
  return (
    <nav aria-label={t.bookings.viewsLabel}>
      <ul className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {bookingViews.map((view) => {
          const active = view === filters.view;
          return (
            <li key={view} className="shrink-0">
              <Link
                href={bookingsHref({ ...filters, view, page: 1 })}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-colors ${active ? "bg-navy text-white ring-navy" : "bg-white text-navy ring-line hover:ring-sky"}`}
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
          <input id="bk-search" type="search" name="q" defaultValue={filters.q} autoFocus={autoFocus} placeholder={t.bookings.searchPlaceholder} className={`${field} w-full ps-11`} />
        </div>
      </div>
      <div>
        <label htmlFor="bk-service" className="block text-sm font-semibold text-navy">
          {t.bookings.service}
        </label>
        <select id="bk-service" name="service" defaultValue={filters.service} className={`${field} mt-1.5 min-w-44`}>
          <option value="all">{t.bookings.allServices}</option>
          {serviceFilters.map((s) => (
            <option key={s} value={s}>
              {t.services[serviceLabelKey[s]]}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="h-11 rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-800">
        {t.bookings.apply}
      </button>
      {active && (
        <Link href={bookingsHref({ ...filters, q: "", service: "all", page: 1 })} className="inline-flex h-11 items-center px-2 font-semibold text-sky-700 hover:underline">
          {t.bookings.clear}
        </Link>
      )}
    </form>
  );
}

function Assignee({ booking, t, meId }: { booking: BookingListItem; t: Dictionary; meId: string }) {
  if (!booking.assignee) return <span className="text-ink-muted">-</span>;
  const first = booking.assignee.name.split(" ")[0] ?? booking.assignee.name;
  const initials = booking.assignee.name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span className="inline-flex items-center gap-2">
      <Avatar size="sm" initials={initials} />
      <span className="truncate">{booking.assignee.id === meId ? t.common.you : first}</span>
    </span>
  );
}

/** Desktop: a table whose whole row opens the booking, in a window over the list. Phones: one card per booking. */
export function BookingsResults({ t, locale, data, filters, meId }: { t: Dictionary; locale: Locale; data: BookingList; filters: Filters; meId: string }) {
  const labels = officeLabels(t);
  if (data.items.length === 0) {
    const narrowed = filters.view !== "all" || filters.q !== "" || filters.service !== "all";
    return (
      <div className="rounded-2xl bg-white p-6 text-ink-muted shadow-card ring-1 ring-line">
        <p>{t.bookings.empty}</p>
        {narrowed && (
          <Link href={bookingsHref({ view: "all", q: "", service: "all", page: 1 })} className="mt-3 inline-flex min-h-11 items-center font-semibold text-sky-700 hover:underline">
            {t.bookings.clear}
          </Link>
        )}
      </div>
    );
  }
  const c = t.bookings.columns;
  const head = "px-3 py-3 text-start text-xs font-semibold uppercase tracking-wider text-ink-muted";
  const detail = (b: BookingListItem) => (
    <>
      {fmt(t.common.travelers, { n: b.travelerCount })}
      {b.departureDate && <> · {formatDate(b.departureDate, locale)}</>}
    </>
  );
  const departure = (b: BookingListItem) => (b.departureDate ? formatDate(b.departureDate, locale) : null);

  return (
    <>
      <div className="relative hidden min-w-0 overflow-x-auto rounded-2xl bg-white shadow-card ring-1 ring-line md:block">
        <table className="w-full min-w-[56rem] text-sm">
          <thead className="border-b border-line bg-surface">
            <tr>
              <th scope="col" className={head}>{c.ref}</th>
              <th scope="col" className={head}>{c.customer}</th>
              <th scope="col" className={head}>{c.trip}</th>
              <th scope="col" className={head}>{c.travelers}</th>
              <th scope="col" className={head}>{c.stage}</th>
              <th scope="col" className={head}>{c.payment}</th>
              <th scope="col" className={head}>{c.assignee}</th>
              <th scope="col" className={head}>{c.updated}</th>
              <th scope="col" className="w-10 px-2 py-3">
                <span className="sr-only">{t.common.open}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.items.map((b) => {
              const Icon = serviceIcon[b.service];
              return (
                <tr key={b.reference} className="group relative cursor-pointer transition-colors hover:bg-sky-50 focus-within:bg-sky-50">
                  <td className="whitespace-nowrap px-3 py-3.5 font-semibold text-navy">
                    <Link href={`/bookings/${b.reference}`} scroll={false} className={`${rowLink} group-hover:text-sky-700 group-hover:underline`} dir="ltr">
                      {b.reference}
                    </Link>
                  </td>
                  <td className="px-3 py-3.5">
                    <p dir="auto" className="font-semibold text-navy">{b.customer.name}</p>
                    <p className="text-xs text-ink-muted" dir="ltr">{b.customer.phone}</p>
                  </td>
                  <td className="max-w-[13rem] px-3 py-3.5">
                    <p dir="auto" className="flex items-center gap-2 text-navy">
                      <Icon className="size-4 shrink-0 text-sky-700" aria-hidden="true" />
                      <span className="truncate">{b.summary}</span>
                    </p>
                    {departure(b) && <p className="text-xs text-ink-muted">{departure(b)}</p>}
                  </td>
                  <td className="px-3 py-3.5 text-navy" dir="ltr">
                    {b.travelerCount}
                  </td>
                  <td className="px-3 py-3.5">
                    <StageBadge stage={b.stage} labels={labels} />
                  </td>
                  <td className="px-3 py-3.5">
                    <PaymentBadge status={b.paymentStatus} labels={labels} />
                  </td>
                  <td className="px-3 py-3.5">
                    <Assignee booking={b} t={t} meId={meId} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-ink-muted">{ago(minutesSinceIso(b.updatedAt), t.common.time)}</td>
                  <td className="px-2 py-3.5">
                    <ChevronRight className={rowArrow} aria-hidden="true" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="grid grid-cols-1 gap-3 md:hidden">
        {data.items.map((b) => {
          const Icon = serviceIcon[b.service];
          return (
            <li key={b.reference} className="group relative cursor-pointer rounded-2xl bg-white p-4 shadow-card ring-1 ring-line transition-colors hover:ring-sky focus-within:ring-sky active:bg-sky-50">
              <div className="flex items-start justify-between gap-3">
                <Link href={`/bookings/${b.reference}`} scroll={false} className={`${rowLink} font-bold text-navy after:rounded-2xl`} dir="ltr">
                  {b.reference}
                </Link>
                <span className="flex items-center gap-1.5">
                  <StageBadge stage={b.stage} labels={labels} />
                  <ChevronRight className={rowArrow} aria-hidden="true" />
                </span>
              </div>
              <p dir="auto" className="mt-2 font-semibold text-navy">{b.customer.name}</p>
              <p dir="auto" className="mt-0.5 flex items-start gap-2 text-sm text-ink-muted">
                <Icon className="mt-0.5 size-4 shrink-0 text-sky-700" aria-hidden="true" />
                <span className="min-w-0 break-words">{b.summary}</span>
              </p>
              <p className="mt-1 text-xs text-ink-muted">{detail(b)}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <PaymentBadge status={b.paymentStatus} labels={labels} />
                <span className="flex items-center gap-3 text-xs text-ink-muted">
                  <Assignee booking={b} t={t} meId={meId} />
                  <span>{ago(minutesSinceIso(b.updatedAt), t.common.time)}</span>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <Pager page={data.page} pageSize={data.pageSize} total={data.total} hrefFor={(page) => bookingsHref({ ...filters, page })} labels={labels} />
    </>
  );
}
