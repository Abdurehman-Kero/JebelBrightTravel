import Image from "next/image";
import Link from "next/link";
import { Bell, FileText, Inbox, Plus, Search, TriangleAlert } from "lucide-react";
import logo from "@/assets/brand/logo-reverse.png";
import { newBookingLabels } from "@/components/bookings/new-booking-labels";
import { NewBookingButton } from "@/components/bookings/NewBookingButton";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";

const notificationIcon = { request: Inbox, receipt: FileText, expiring: TriangleAlert } as const;

export type Notification = { id: string; key: keyof typeof notificationIcon; ref: string };

/**
 * The top bar. Wide screens: on the page's own colour, with the round search field that searches every booking (name, phone, reference), the
 * bell and "New Booking". Phones: navy, with the logo and icon buttons; the search icon opens the bookings search.
 */
export function Topbar({ t, locale, notifications }: { t: Dictionary; locale: Locale; notifications: Notification[] }) {
  const icon = "grid size-9 place-items-center rounded-lg hover:bg-white/10 lg:size-11 lg:rounded-full lg:hover:bg-white";
  return (
    <header className="z-30 flex h-12 items-center gap-1 bg-night px-3 text-white sm:gap-2 sm:px-4 lg:sticky lg:top-0 lg:h-[5.25rem] lg:gap-4 lg:bg-surface lg:px-8 lg:text-night">
      <Link href="/" aria-label={t.common.portal} className="me-auto shrink-0 rounded-lg lg:hidden">
        <Image src={logo} alt="" className="h-7 w-auto" />
      </Link>

      <form action="/bookings" role="search" className="hidden max-w-3xl flex-1 lg:block">
        <label className="relative block">
          <span className="sr-only">{t.common.searchLabel}</span>
          <Search className="pointer-events-none absolute start-6 top-1/2 size-6 -translate-y-1/2 text-night" aria-hidden="true" />
          <input
            type="search"
            name="q"
            placeholder={`${t.common.search}...`}
            className="h-[3.25rem] w-full rounded-full border border-line bg-white/70 ps-[4.25rem] pe-5 text-base text-night shadow-card placeholder:text-ink-muted focus-visible:bg-white"
          />
        </label>
      </form>

      <div className="flex items-center gap-1 sm:gap-2 lg:ms-auto lg:gap-3">
        <Link href="/bookings?focus=1" aria-label={t.common.searchLabel} className={`${icon} lg:hidden`}>
          <Search className="size-5" aria-hidden="true" />
        </Link>

        <details data-popover className="relative">
          <summary aria-label={t.common.notifications} className={`${icon} relative`}>
            <Bell className="size-5 lg:size-6.5" aria-hidden="true" />
            {notifications.length > 0 && <span aria-hidden="true" className="absolute end-2 top-1.5 size-2.5 rounded-full bg-red-500 ring-2 ring-night lg:end-2.5 lg:top-2 lg:size-3 lg:ring-surface" />}
          </summary>
          <div className="fixed inset-x-3 top-[3.25rem] z-40 rounded-2xl border border-line bg-white p-2 text-navy shadow-pop sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-2 sm:w-[22rem]">
            <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">{t.common.notifications}</p>
            <ul className="grid grid-cols-1 gap-0.5">
              {notifications.length === 0 && <li className="px-3 py-3 text-sm text-ink-muted">{t.notifications.empty}</li>}
              {notifications.map((n) => {
                const Icon = notificationIcon[n.key];
                return (
                  <li key={n.id}>
                    <Link href={`/bookings/${n.ref}`} className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 hover:bg-surface">
                      <span className="grid grid-cols-1 size-9 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700">
                        <Icon className="size-4.5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-medium">{fmt(t.notifications.items[n.key], { ref: n.ref })}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </details>

        <NewBookingButton
          t={newBookingLabels(t)}
          defaultLanguage={locale}
          label={t.common.newBooking}
          className="inline-flex h-9 items-center gap-2.5 rounded-lg bg-sky px-2.5 font-semibold text-night transition-colors hover:bg-sky-300 sm:px-4 lg:h-[3.25rem] lg:rounded-full lg:bg-night-btn lg:px-6 lg:text-white lg:hover:bg-royal"
        >
          <Plus className="size-5 lg:size-6" aria-hidden="true" />
          <span className="hidden sm:inline">{t.common.newBooking}</span>
        </NewBookingButton>
      </div>
    </header>
  );
}
