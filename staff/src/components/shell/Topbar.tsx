import Image from "next/image";
import Link from "next/link";
import { Bell, FileText, Inbox, Plus, Search, TriangleAlert } from "lucide-react";
import logo from "@/assets/brand/logo-reverse.png";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";

const notificationIcon = { request: Inbox, receipt: FileText, expiring: TriangleAlert } as const;

export type Notification = { id: string; key: keyof typeof notificationIcon; ref: string };

/**
 * The top bar. Wide screens: white, with the search field that searches every booking (name, phone, reference), the
 * bell and "New booking". Phones: navy, with the logo and icon buttons; the search icon opens the bookings search.
 */
export function Topbar({ t, notifications }: { t: Dictionary; notifications: Notification[] }) {
  const icon = "grid size-9 place-items-center rounded-lg hover:bg-white/10 lg:size-11 lg:rounded-xl lg:hover:bg-surface";
  return (
    <header className="z-30 flex h-12 items-center lg:sticky lg:top-0 lg:h-16 gap-1 bg-navy-950 px-3 text-white sm:gap-2 sm:px-4 lg:gap-4 lg:border-b lg:border-line lg:bg-white lg:px-8 lg:text-navy">
      <Link href="/" aria-label={t.common.portal} className="me-auto shrink-0 rounded-lg lg:hidden">
        <Image src={logo} alt="" className="h-7 w-auto" />
      </Link>

      <form action="/bookings" role="search" className="hidden max-w-xl flex-1 lg:block">
        <label className="relative block">
          <span className="sr-only">{t.common.searchLabel}</span>
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-[1.15rem] -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            name="q"
            placeholder={t.common.search}
            className="h-11 w-full rounded-xl border border-line bg-surface ps-11 pe-4 text-navy placeholder:text-ink-muted focus-visible:bg-white"
          />
        </label>
      </form>

      <div className="flex items-center gap-1 sm:gap-2 lg:ms-auto lg:gap-3">
        <Link href="/bookings?focus=1" aria-label={t.common.searchLabel} className={`${icon} lg:hidden`}>
          <Search className="size-5" aria-hidden="true" />
        </Link>

        <details data-popover className="relative">
          <summary aria-label={t.common.notifications} className={`${icon} relative`}>
            <Bell className="size-5" aria-hidden="true" />
            {notifications.length > 0 && <span aria-hidden="true" className="absolute end-2.5 top-2.5 size-2.5 rounded-full bg-sky ring-2 ring-navy-950 lg:ring-white" />}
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

        <Link
          href="/new-booking"
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-sky px-2.5 lg:h-11 lg:rounded-xl font-semibold text-navy transition-colors hover:bg-sky-300 sm:px-4"
          aria-label={t.common.newBooking}
        >
          <Plus className="size-5" aria-hidden="true" />
          <span className="hidden sm:inline">{t.common.newBooking}</span>
        </Link>
      </div>
    </header>
  );
}
